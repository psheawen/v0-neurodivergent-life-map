"use client"

import { useState, useRef, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import {
  MessageCircle,
  Send,
  X,
  Bot,
  User,
  Sparkles,
  Loader2,
  Volume2,
  VolumeX,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useVoice } from "@/hooks/use-voice"
import { cn } from "@/lib/utils"

const quickPrompts = [
  "What study strategies work well for ADHD?",
  "How do I apply for disability support at university?",
  "What assistive tech can help with dyslexia?",
  "How do I find neurodivergent-friendly courses?",
  "What scholarships exist for neurodivergent students?",
]

function getMessageText(msg: { parts?: Array<{ type: string; text?: string }> }): string {
  if (!msg.parts || !Array.isArray(msg.parts)) return ""
  return msg.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
}

export function EducationChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { speaking, supported, speakText, stopSpeaking } = useVoice()
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null)

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat/education" }),
  })

  const isLoading = status === "streaming" || status === "submitted"

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return
    sendMessage({ text: trimmed })
    setInput("")
  }

  const handleQuickPrompt = (prompt: string) => {
    if (isLoading) return
    sendMessage({ text: prompt })
  }

  const handleSpeak = (msgId: string, text: string) => {
    if (speakingMsgId === msgId && speaking) {
      stopSpeaking()
      setSpeakingMsgId(null)
    } else {
      speakText(text)
      setSpeakingMsgId(msgId)
    }
  }

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 p-0"
        aria-label="Open education chatbot"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    )
  }

  return (
    <Card className="fixed bottom-6 right-6 z-50 flex h-[520px] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border shadow-xl">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border bg-primary/5 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
          <Bot className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">Education Guide</p>
          <p className="text-xs text-muted-foreground">
            {isLoading ? "Thinking..." : "Ask me anything about education pathways"}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => setIsOpen(false)}
          aria-label="Close chatbot"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3">
        {messages.length === 0 ? (
          <div className="flex flex-col gap-4 pt-4">
            <div className="flex items-center gap-2 text-center">
              <Sparkles className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium text-foreground">How can I help you today?</p>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              I can help with study strategies, finding courses, applying for support services, scholarships, and more.
            </p>
            <div className="flex flex-col gap-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleQuickPrompt(prompt)}
                  disabled={isLoading}
                  className="rounded-lg border border-border bg-card px-3 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted/50 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((msg) => {
              const text = getMessageText(msg)
              const isUser = msg.role === "user"
              const isSpeakingThis = speakingMsgId === msg.id && speaking

              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-2",
                    isUser ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                      isUser ? "bg-primary/10" : "bg-accent/10"
                    )}
                  >
                    {isUser ? (
                      <User className="h-3 w-3 text-primary" />
                    ) : (
                      <Bot className="h-3 w-3 text-accent" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "flex max-w-[80%] flex-col gap-1 rounded-xl px-3 py-2",
                      isUser
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    )}
                  >
                    <p className="text-xs leading-relaxed whitespace-pre-wrap">{text}</p>
                    {!isUser && text && supported.tts && (
                      <button
                        onClick={() => handleSpeak(msg.id, text)}
                        className={cn(
                          "mt-1 flex items-center gap-1 self-start text-[10px] transition-colors",
                          isUser
                            ? "text-primary-foreground/70 hover:text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                        aria-label={isSpeakingThis ? "Stop reading" : "Listen to response"}
                      >
                        {isSpeakingThis ? (
                          <VolumeX className="h-3 w-3" />
                        ) : (
                          <Volume2 className="h-3 w-3" />
                        )}
                        {isSpeakingThis ? "Stop" : "Listen"}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10">
                  <Bot className="h-3 w-3 text-accent" />
                </div>
                <div className="rounded-xl bg-muted px-3 py-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border bg-card px-3 py-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about education..."
            disabled={isLoading}
            className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50"
          />
          <Button
            type="submit"
            size="sm"
            disabled={!input.trim() || isLoading}
            className="h-9 w-9 shrink-0 p-0"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </Card>
  )
}
