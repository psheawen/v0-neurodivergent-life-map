"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { Volume2, VolumeX, Mic, MicOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface VoiceControlsProps {
  textToRead?: string
  onVoiceResult?: (text: string) => void
  showTTS?: boolean
  showSTT?: boolean
  className?: string
  ttsLabel?: string
  sttLabel?: string
}

function useSpeechSupport() {
  const [ttsSupported, setTtsSupported] = useState(false)
  const [sttSupported, setSttSupported] = useState(false)

  useEffect(() => {
    setTtsSupported(typeof window !== "undefined" && "speechSynthesis" in window)
    setSttSupported(
      typeof window !== "undefined" &&
        ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)
    )
  }, [])

  return { ttsSupported, sttSupported }
}

export function VoiceControls({
  textToRead = "",
  onVoiceResult,
  showTTS = true,
  showSTT = false,
  className,
  ttsLabel = "Listen",
  sttLabel = "Answer with Voice",
}: VoiceControlsProps) {
  const { ttsSupported, sttSupported } = useSpeechSupport()
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef<ReturnType<typeof createRecognition> | null>(null)

  const handleTTS = useCallback(() => {
    if (!ttsSupported) return
    const synth = window.speechSynthesis

    if (isSpeaking) {
      synth.cancel()
      setIsSpeaking(false)
      return
    }

    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(textToRead)
    utterance.rate = 0.9
    utterance.pitch = 1
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    setIsSpeaking(true)
    synth.speak(utterance)
  }, [ttsSupported, isSpeaking, textToRead])

  const handleSTT = useCallback(() => {
    if (!sttSupported) return

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop()
      setIsListening(false)
      return
    }

    const recognition = createRecognition()
    if (!recognition) return

    recognitionRef.current = recognition
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = "en-US"

    recognition.onresult = (event: { results: { transcript: string }[][] }) => {
      const transcript = event.results[0]?.[0]?.transcript ?? ""
      if (transcript && onVoiceResult) {
        onVoiceResult(transcript)
      }
      setIsListening(false)
    }
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)

    setIsListening(true)
    recognition.start()
  }, [sttSupported, isListening, onVoiceResult])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel()
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  const showAnyButton = (showTTS && ttsSupported) || (showSTT && sttSupported)

  if (!showAnyButton) {
    return null
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {showTTS && ttsSupported && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleTTS}
          className={cn(
            "gap-1.5 text-xs",
            isSpeaking && "bg-primary/10 border-primary/30 text-primary"
          )}
          aria-label={isSpeaking ? "Stop reading aloud" : ttsLabel}
        >
          {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{isSpeaking ? "Stop" : ttsLabel}</span>
        </Button>
      )}
      {showSTT && sttSupported && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleSTT}
          className={cn(
            "gap-1.5 text-xs",
            isListening && "bg-primary/10 border-primary/30 text-primary animate-pulse"
          )}
          aria-label={isListening ? "Stop listening" : sttLabel}
        >
          {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          <span>{isListening ? "Listening..." : sttLabel}</span>
        </Button>
      )}
    </div>
  )
}

function createRecognition() {
  if (typeof window === "undefined") return null
  const SpeechRecognition =
    (window as unknown as { SpeechRecognition?: new () => SpeechRecognition }).SpeechRecognition ??
    (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition }).webkitSpeechRecognition
  if (!SpeechRecognition) return null
  return new SpeechRecognition()
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: { results: { transcript: string }[][] }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
}

export function fuzzyMatchOption(transcript: string, options: { value: string; label: string }[]): string | null {
  const normalized = transcript.toLowerCase().trim()
  let bestMatch: string | null = null
  let bestScore = 0

  for (const opt of options) {
    const label = opt.label.toLowerCase()
    const words = normalized.split(/\s+/)
    let score = 0

    for (const word of words) {
      if (word.length > 2 && label.includes(word)) {
        score += word.length
      }
    }

    if (label.includes(normalized)) {
      score += normalized.length * 2
    }

    if (score > bestScore) {
      bestScore = score
      bestMatch = opt.value
    }
  }

  return bestScore >= 3 ? bestMatch : null
}
