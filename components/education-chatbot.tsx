"use client"

import { useState, useRef, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { MessageSquare, Send, X, Plus, CheckCircle2, Sparkles, BookOpen, Brain, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer"
import { cn } from "@/lib/utils"
import type { EducationChatMessage } from "@/app/api/education-chat/route"

interface Phase {
  id: string
  title: string
  description: string
  items: { id: string; label: string }[]
}

interface EducationChatbotProps {
  onAddPhase: (phase: Phase) => void
  pathwayContext: string
  isStressed: boolean
}

const STARTER_PROMPTS = [
  { icon: BookOpen, label: "What courses suit my learning style?" },
  { icon: Brain, label: "Help me plan study strategies for ADHD" },
  { icon: Target, label: "I want to prepare for a coding bootcamp" },
]

function getUIMessageText(msg: { parts?: Array<{ type: string; text?: string }> }): string {
  if (!msg.parts || !Array.isArray(msg.parts)) return ""
  return msg.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
}

export function EducationChatbot({ onAddPhase, pathwayContext, isStressed }: EducationChatbotProps) {
  const [open, setOpen] = useState(false)
  const [addedPhases, setAddedPhases] = useState<Set<string>>(new Set())
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const { messages, sendMessage, addToolOutput, status } =
    useChat<EducationChatMessage>({
      transport: new DefaultChatTransport({
        api: "/api/education-chat",
        prepareSendMessagesRequest: ({ id, messages }) => ({
          body: {
            id,
            messages,
            pathwayContext,
          },
        }),
      }),

      onToolCall({ toolCall }) {
        if (toolCall.dynamic) return
        // generatePhase is a client-side tool — we don't auto-respond
        // The user must click "Add to Pathway" to provide the output
      },
    })

  const isLoading = status === "streaming" || status === "submitted"

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  const handleSend = (text: string) => {
    if (!text.trim() || isLoading) return
    sendMessage({ text })
    setInput("")
  }

  const handleAddPhase = (
    toolCallId: string,
    phaseInput: { title: string; description: string; items: { id: string; label: string }[] }
  ) => {
    const phase: Phase = {
      id: `custom-${Date.now()}`,
      title: phaseInput.title,
      description: phaseInput.description,
      items: phaseInput.items,
    }

    onAddPhase(phase)
    setAddedPhases((prev) => new Set(prev).add(toolCallId))

    addToolOutput({
      tool: "generatePhase",
      toolCallId,
      output: `Phase "${phase.title}" was successfully added to the education pathway.`,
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
          aria-label="Open education advisor chat"
        >
          <MessageSquare className="h-6 w-6" />
        </Button>
      </div>

      {/* Chat drawer */}
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="max-h-[75vh]">
          <DrawerHeader className="border-b border-border pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <DrawerTitle className="text-base">Education Advisor</DrawerTitle>
                  <DrawerDescription className="text-xs">
                    Ask questions or get custom pathway phases
                  </DrawerDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DrawerHeader>

          {/* Messages area */}
          <ScrollArea className="flex-1 px-4" style={{ height: "calc(75vh - 180px)" }}>
            <div ref={scrollRef} className="flex flex-col gap-4 py-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">
                      Hi! I'm your education advisor.
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Ask me anything about education, or I can create custom pathway phases for you.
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
                              "max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed",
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

                        if (
                          part.state === "input-available" ||
                          part.state === "output-available"
                        ) {
                          return (
                            <Card
                              key={index}
                              className={cn(
                                "max-w-[85%]",
                                isAdded
                                  ? "border-success/30 bg-success/5"
                                  : "border-primary/20"
                              )}
                            >
                              <CardContent className="p-3">
                                <div className="flex flex-col gap-2">
                                  <div className="flex items-center gap-2">
                                    <Badge
                                      variant="outline"
                                      className="text-xs border-primary/30 text-primary"
                                    >
                                      New Phase
                                    </Badge>
                                    {isAdded && (
                                      <Badge className="bg-success/10 text-success border-0 text-xs">
                                        Added
                                      </Badge>
                                    )}
                                  </div>
                                  <h4 className="text-sm font-semibold text-foreground">
                                    {part.input.title}
                                  </h4>
                                  <p className="text-xs text-muted-foreground leading-relaxed">
                                    {part.input.description}
                                  </p>
                                  <div className="flex flex-col gap-1.5">
                                    {part.input.items.map((item) => (
                                      <div
                                        key={item.id}
                                        className="flex items-start gap-2 text-xs text-muted-foreground"
                                      >
                                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-muted-foreground/50" />
                                        <span className="leading-relaxed">{item.label}</span>
                                      </div>
                                    ))}
                                  </div>
                                  {!isAdded && part.state === "input-available" && (
                                    <Button
                                      size="sm"
                                      className="mt-1 gap-1.5"
                                      onClick={() =>
                                        handleAddPhase(part.toolCallId, part.input)
                                      }
                                    >
                                      <Plus className="h-3.5 w-3.5" />
                                      Add to Pathway
                                    </Button>
                                  )}
                                  {isAdded && (
                                    <p className="text-xs text-success mt-1">
                                      Phase added to your education pathway!
                                    </p>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          )
                        }

                        if (part.state === "output-error") {
                          return (
                            <div
                              key={index}
                              className="text-xs text-destructive"
                            >
                              Something went wrong generating the phase. Please try again.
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
                      <span className="animate-bounce" style={{ animationDelay: "0ms" }}>.</span>
                      <span className="animate-bounce" style={{ animationDelay: "150ms" }}>.</span>
                      <span className="animate-bounce" style={{ animationDelay: "300ms" }}>.</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input area */}
          <div className="border-t border-border p-4">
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
                placeholder="Ask about education, study tips..."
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
        </DrawerContent>
      </Drawer>
    </>
  )
}
