import {
  convertToModelMessages,
  streamText,
  tool,
  UIMessage,
  validateUIMessages,
  InferUITools,
  UIDataTypes,
} from "ai"
import { createGroq } from "@ai-sdk/groq"
import * as z from "zod"

export const maxDuration = 30

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
  compatibility: "compatible",
})

const generatePhaseTool = tool({
  description:
    "Generate a new custom education pathway phase with a title, description, and checklist items. Use this when the user asks you to create a study plan, prepare them for a bootcamp, help them with a specific educational goal, or any request that would benefit from actionable steps added to their pathway.",
  inputSchema: z.object({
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

const tools = {
  generatePhase: generatePhaseTool,
} as const

export type EducationChatMessage = UIMessage<
  never,
  UIDataTypes,
  InferUITools<typeof tools>
>

export async function POST(req: Request) {
  const body = await req.json()
  const { pathwayContext } = body

  const messages = await validateUIMessages<EducationChatMessage>({
    messages: body.messages,
    tools,
  })

  const systemPrompt = `You are a friendly, encouraging education advisor built specifically for neurodivergent learners. You understand that neurodivergent people (ADHD, autism, dyslexia, etc.) have unique strengths and may need different approaches to education.

Your role:
- Answer questions about education, study strategies, learning accommodations, and career paths
- Provide practical, actionable advice tailored to neurodivergent learning styles
- Be warm, patient, and break things down into clear steps
- When the user asks for help with a specific educational goal (like preparing for a bootcamp, planning study schedules, or tackling a new subject), use the generatePhase tool to create a custom phase they can add to their pathway

Current Education Pathway Context:
${pathwayContext || "The user has the standard education pathway with phases: Explore Your Options, Prepare Your Application, Transition and Settle In, and Sustain and Thrive."}

Guidelines for generating phases:
- Create 3-6 clear, achievable checklist items
- Make each item specific and actionable (not vague)
- Consider neurodivergent-friendly strategies (breaking tasks into small steps, including sensory breaks, using visual aids, etc.)
- Give phase IDs that are unique (use 'custom-' prefix followed by a short identifier)
- Give item IDs that are unique (use the phase prefix, e.g. 'custom-boot-1a')

Always be supportive and celebrate the user's curiosity and initiative.`

  const result = streamText({
    model: groq("llama-3.3-70b-versatile"),
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    tools,
  })

  return result.toUIMessageStreamResponse()
}
