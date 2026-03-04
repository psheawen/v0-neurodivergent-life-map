import {
  convertToModelMessages,
  streamText,
  tool,
  UIMessage,
  validateUIMessages,
  InferUITools,
  UIDataTypes,
} from "ai"
import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import * as z from "zod"

export const maxDuration = 30

const groq = createOpenAICompatible({
  name: "groq",
  baseURL: "https://api.groq.com/openai/v1",
  headers: {
    Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
  },
})

const generatePhaseTool = tool({
  description:
    "Generate a new custom phase with a title, description, and checklist items for a specific pathway. Use this when the user asks you to create a study plan, add steps to a journey, prepare them for something, help with educational goals, or any request that would benefit from actionable steps. You MUST specify which pathwayId this phase belongs to.",
  inputSchema: z.object({
    pathwayId: z
      .string()
      .describe(
        "The ID of the pathway to add this phase to. Must be one of: 'education', 'strengths', 'scholarship', or a custom pathway ID."
      ),
    title: z.string().describe("A short descriptive title for the phase, e.g. 'Bootcamp Preparation'"),
    description: z
      .string()
      .describe("A 1-2 sentence description of what this phase covers and why it matters"),
    items: z
      .array(
        z.object({
          id: z.string().describe("A unique short ID like 'custom-1a'"),
          label: z.string().describe("A clear, actionable checklist item the user can complete"),
        })
      )
      .describe("3-6 actionable checklist items for the user to work through"),
  }),
  outputSchema: z.string(),
})

const createPathwayTool = tool({
  description:
    "Create an entirely new pathway/journey with its own phases. Use this when the user wants to start a new journey that does not fit into the existing Education, Strength Discovery, or Scholarship pathways. For example: attending a bootcamp, learning a musical instrument, starting a business, etc.",
  inputSchema: z.object({
    id: z.string().describe("A unique short kebab-case ID for the pathway, e.g. 'bootcamp-journey'"),
    title: z.string().describe("A display title for the pathway, e.g. 'Bootcamp Journey'"),
    description: z
      .string()
      .describe("A 1-2 sentence description of this pathway"),
    icon: z
      .enum(["graduation", "star", "coins"])
      .describe("Icon type: 'graduation' for learning, 'star' for personal growth, 'coins' for financial"),
    phases: z
      .array(
        z.object({
          id: z.string().describe("A unique phase ID like 'boot-phase-1'"),
          title: z.string().describe("Phase title, e.g. 'Phase 1: Research Programs'"),
          description: z.string().describe("A short description of this phase"),
          items: z
            .array(
              z.object({
                id: z.string().describe("A unique item ID"),
                label: z.string().describe("A clear, actionable checklist item"),
              })
            )
            .describe("3-6 actionable checklist items"),
        })
      )
      .describe("2-4 phases for this pathway"),
  }),
  outputSchema: z.string(),
})

const tools = {
  generatePhase: generatePhaseTool,
  createPathway: createPathwayTool,
} as const

export type PathwayChatTools = typeof tools

export type PathwayChatMessage = UIMessage<
  never,
  UIDataTypes,
  InferUITools<typeof tools>
>

export async function POST(req: Request) {
  const body = await req.json()
  const { pathwayContext } = body

  const messages = await validateUIMessages<PathwayChatMessage>({
    messages: body.messages,
    tools,
  })

  const systemPrompt = `You are a friendly, encouraging life pathway advisor built specifically for neurodivergent learners. You understand that neurodivergent people (ADHD, autism, dyslexia, etc.) have unique strengths and may need different approaches.

Your role:
- Answer questions about education, strengths, scholarships, career paths, and personal development
- Provide practical, actionable advice tailored to neurodivergent learning styles
- Be warm, patient, and break things down into clear steps
- When the user asks for help with a specific goal within an EXISTING pathway, use the generatePhase tool to add a new phase to that pathway
- When the user wants to start an entirely NEW journey that doesn't fit existing pathways, use the createPathway tool to create a new pathway with multiple phases

Existing pathways the user has:
${pathwayContext || "Education Pathway, Strength Discovery, Scholarship Journey"}

Guidelines for generating phases:
- Create 3-6 clear, achievable checklist items
- Make each item specific and actionable (not vague)
- Consider neurodivergent-friendly strategies (breaking tasks into small steps, sensory breaks, visual aids, etc.)
- Use unique IDs with 'custom-' prefix

Guidelines for creating new pathways:
- Include 2-4 phases that progress logically
- Each phase should have 3-6 checklist items
- Make the pathway title concise and descriptive
- Choose the most appropriate icon type

Always be supportive and celebrate the user's curiosity and initiative.`

  const result = streamText({
    model: groq.chatModel("llama-3.3-70b-versatile"),
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    tools,
  })

  return result.toUIMessageStreamResponse()
}
