"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls } from "ai"
import {
  MessageSquare,
  Send,
  Plus,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Brain,
  Target,
  Rocket,
  GraduationCap,
  Star,
  Coins,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import type { PathwayChatMessage } from "@/app/api/education-chat/route"

interface Phase {
  id: string
  title: string
  description: string
  items: { id: string; label: string }[]
}

interface NewPathway {
  id: string
  title: string
  description: string
  icon: "graduation" | "star" | "coins"
  phases: Phase[]
}

interface PathwayChatbotProps {
  onAddPhase: (pathwayId: string, phase: Phase) => void
  onAddPathway: (pathway: NewPathway) => void
  pathwayContext: string
  isStressed: boolean
}

const STARTER_PROMPTS = [
  { icon: BookOpen, label: "What courses suit my learning style?" },
  { icon: Brain, label: "Help me plan study strategies for ADHD" },
  { icon: Target, label: "I want to prepare for a coding bootcamp" },
  { icon: Rocket, label: "Create a new journey for me" },
]

function PathwayIcon({ type, className }: { type: string; className?: string }) {
  if (type === "graduation") return <GraduationCap className={className} />
  if (type === "star") return <Star className={className} />
  return <Coins className={className} />
}

export function PathwayChatbot({ onAddPhase, onAddPathway, pathwayContext, isStressed }: PathwayChatbotProps) {
  const [open, setOpen] = useState(false)
  const [addedPhases, setAddedPhases] = useState<Set<string>>(new Set())
  const [addedPathways, setAddedPathways] = useState<Set<string>>(new Set())
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/education-chat",
        prepareSendMessagesRequest: ({ id, messages }) => ({
          body: {
            id,
            messages,
            pathwayContext,
          },
        }),
      }),
    [pathwayContext]
  )

  const { messages, sendMessage, addToolOutput, status } =
    useChat<PathwayChatMessage>({
      transport,
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,

      onToolCall({ toolCall }) {
        if (toolCall.dynamic) return
        // Both tools are client-side — user must click to approve
        // Do not auto-resolve; the user will click "Add to Pathway" / "Create Journey"
      },
    })

  const isLoading = status === "streaming" || status === "submitted"

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  useEffect(() => {
    console.log("[v0] Chat status:", status)
    console.log("[v0] Messages count:", messages.length)
    if (messages.length > 0) {
      const last = messages[messages.length - 1]
      console.log("[v0] Last message role:", last.role, "parts:", last.parts.map(p => p.type))
    }
  }, [messages, status])

  const handleSend = (text: string) => {
    if (!text.trim() || isLoading) return
    console.log("[v0] Sending message:", text)
    sendMessage({ text })
    setInput("")
  }

  const handleAddPhase = (
    toolCallId: string,
    phaseInput: { pathwayId: string; title: string; description: string; items: { id: string; label: string }[] }
  ) => {
    const phase: Phase = {
      id: `custom-${Date.now()}`,
      title: phaseInput.title,
      description: phaseInput.description,
      items: phaseInput.items,
    }

    onAddPhase(phaseInput.pathwayId, phase)
    setAddedPhases((prev) => new Set(prev).add(toolCallId))

    addToolOutput({
      tool: "generatePhase",
      toolCallId,
      output: `Phase "${phase.title}" was successfully added to the pathway.`,
    })
  }

  const handleAddPathway = (
    toolCallId: string,
    pathwayInput: NewPathway
  ) => {
    onAddPathway(pathwayInput)
    setAddedPathways((prev) => new Set(prev).add(toolCallId))

    addToolOutput({
      tool: "createPathway",
      toolCallId,
      output: `Pathway "${pathwayInput.title}" was successfully created with ${pathwayInput.phases.length} phases.`,
    })
  }

  if (isStressed) return null

  return (
    <>
      {/* Floating chat button */}
      <div className="fixed bottom-6 right-6 z-40">
        <Button
          size="lg"
          className="h-14 w-14 rounded-full shadow-lg"
          onClick={() => setOpen(true)}
          aria-label="Open pathway advisor chat"
        >
          <MessageSquare className="h-6 w-6" />
        </Button>
      </div>

      {/* Chat sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="flex h-full w-full flex-col p-0 sm:max-w-md">
          <SheetHeader className="shrink-0 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <div>
                <SheetTitle className="text-base">Pathway Advisor</SheetTitle>
                <SheetDescription className="text-xs">
                  Ask questions, add phases, or create new journeys
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          {/* Messages area */}
          <ScrollArea className="min-h-0 flex-1 px-4">
            <div ref={scrollRef} className="flex flex-col gap-4 py-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">
                      {"Hi! I'm your pathway advisor."}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Ask me anything about education, strengths, or scholarships. I can add phases to existing pathways or create entirely new journeys.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 w-full max-w-sm">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt.label}
                        onClick={() => handleSend(prompt.label)}
                        className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-muted/50"
                      >
                        <prompt.icon className="h-4 w-4 shrink-0 text-primary" />
                        <span className="leading-relaxed">{prompt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex flex-col gap-2",
                      message.role === "user" ? "items-end" : "items-start"
                    )}
                  >
                    {message.parts.map((part, index) => {
                      if (part.type === "text" && part.text.trim()) {
                        return (
                          <div
                            key={index}
                            className={cn(
                              "max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                              message.role === "user"
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-foreground"
                            )}
                          >
                            {part.text}
                          </div>
                        )
                      }

                      if (part.type === "tool-generatePhase") {
                        const isAdded = addedPhases.has(part.toolCallId)

                        if (part.state === "input-streaming") {
                          return (
                            <Card key={index} className="max-w-[85%] border-primary/20">
                              <CardContent className="p-3">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Sparkles className="h-3.5 w-3.5 animate-pulse text-primary" />
                                  Creating a custom phase...
                                </div>
                              </CardContent>
                            </Card>
                          )
                        }

                        if (part.state === "input-available" || part.state === "output-available") {
                          return (
                            <Card
                              key={index}
                              className={cn(
                                "max-w-[85%]",
                                isAdded ? "border-green-500/30 bg-green-50 dark:bg-green-950/20" : "border-primary/20"
                              )}
                            >
                              <CardContent className="p-3">
                                <div className="flex flex-col gap-2">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                                      New Phase
                                    </Badge>
                                    <Badge variant="outline" className="text-xs">
                                      {part.input.pathwayId}
                                    </Badge>
                                    {isAdded && (
                                      <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs">
                                        Added
                                      </Badge>
                                    )}
                                  </div>
                                  <h4 className="text-sm font-semibold text-foreground">{part.input.title}</h4>
                                  <p className="text-xs text-muted-foreground leading-relaxed">{part.input.description}</p>
                                  <div className="flex flex-col gap-1.5">
                                    {part.input.items.map((item) => (
                                      <div key={item.id} className="flex items-start gap-2 text-xs text-muted-foreground">
                                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-muted-foreground/50" />
                                        <span className="leading-relaxed">{item.label}</span>
                                      </div>
                                    ))}
                                  </div>
                                  {!isAdded && part.state === "input-available" && (
                                    <Button
                                      size="sm"
                                      className="mt-1 gap-1.5"
                                      onClick={() => handleAddPhase(part.toolCallId, part.input)}
                                    >
                                      <Plus className="h-3.5 w-3.5" />
                                      Add to Pathway
                                    </Button>
                                  )}
                                  {isAdded && (
                                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                      Phase added to your pathway!
                                    </p>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          )
                        }

                        if (part.state === "output-error") {
                          return (
                            <div key={index} className="text-xs text-destructive">
                              Something went wrong generating the phase. Please try again.
                            </div>
                          )
                        }
                      }

                      if (part.type === "tool-createPathway") {
                        const isAdded = addedPathways.has(part.toolCallId)

                        if (part.state === "input-streaming") {
                          return (
                            <Card key={index} className="max-w-[85%] border-primary/20">
                              <CardContent className="p-3">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Rocket className="h-3.5 w-3.5 animate-pulse text-primary" />
                                  Building a new journey...
                                </div>
                              </CardContent>
                            </Card>
                          )
                        }

                        if (part.state === "input-available" || part.state === "output-available") {
                          return (
                            <Card
                              key={index}
                              className={cn(
                                "max-w-[85%]",
                                isAdded ? "border-green-500/30 bg-green-50 dark:bg-green-950/20" : "border-primary/20"
                              )}
                            >
                              <CardContent className="p-3">
                                <div className="flex flex-col gap-3">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                                      New Journey
                                    </Badge>
                                    {isAdded && (
                                      <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs">
                                        Created
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                                      <PathwayIcon type={part.input.icon} className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                      <h4 className="text-sm font-semibold text-foreground">{part.input.title}</h4>
                                      <p className="text-xs text-muted-foreground">{part.input.description}</p>
                                    </div>
                                  </div>
                                  <div className="flex flex-col gap-2">
                                    {part.input.phases.map((phase) => (
                                      <div key={phase.id} className="rounded-lg border border-border/50 p-2">
                                        <p className="text-xs font-medium text-foreground">{phase.title}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">{phase.items.length} steps</p>
                                      </div>
                                    ))}
                                  </div>
                                  {!isAdded && part.state === "input-available" && (
                                    <Button
                                      size="sm"
                                      className="mt-1 gap-1.5"
                                      onClick={() => handleAddPathway(part.toolCallId, part.input)}
                                    >
                                      <Plus className="h-3.5 w-3.5" />
                                      Create Journey
                                    </Button>
                                  )}
                                  {isAdded && (
                                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                      Journey created! Select it from the pathway cards above.
                                    </p>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          )
                        }

                        if (part.state === "output-error") {
                          return (
                            <div key={index} className="text-xs text-destructive">
                              Something went wrong creating the journey. Please try again.
                            </div>
                          )
                        }
                      }

                      return null
                    })}
                  </div>
                ))
              )}

              {isLoading && messages[messages.length - 1]?.role === "user" && (
                <div className="flex items-start">
                  <div className="rounded-xl bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
                    <span className="inline-flex gap-1">
                      <span className="animate-bounce" style={{ animationDelay: "0ms" }}>{"."}</span>
                      <span className="animate-bounce" style={{ animationDelay: "150ms" }}>{"."}</span>
                      <span className="animate-bounce" style={{ animationDelay: "300ms" }}>{"."}</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input area */}
          <div className="shrink-0 border-t border-border p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSend(input)
              }}
              className="flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about education, strengths, scholarships..."
                disabled={isLoading}
                className="flex-1 rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 disabled:opacity-50"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!input.trim() || isLoading}
                className="h-10 w-10 shrink-0 p-0"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
