"use client"

import { useState, useCallback, useRef, useEffect } from "react"

interface UseVoiceReturn {
  speaking: boolean
  listening: boolean
  transcript: string
  supported: { tts: boolean; stt: boolean }
  speakText: (text: string) => void
  stopSpeaking: () => void
  startListening: () => void
  stopListening: () => void
  resetTranscript: () => void
}

export function useVoice(): UseVoiceReturn {
  const [speaking, setSpeaking] = useState(false)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [supported, setSupported] = useState({ tts: false, stt: false })
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    const tts = typeof window !== "undefined" && "speechSynthesis" in window
    const stt = typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)
    setSupported({ tts, stt })
  }, [])

  const speakText = useCallback((text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1.0
    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }, [])

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
    }
  }, [])

  const startListening = useCallback(() => {
    if (typeof window === "undefined") return
    const SpeechRecognitionAPI = (window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    if (!SpeechRecognitionAPI) return

    const recognition = new (SpeechRecognitionAPI as new () => SpeechRecognition)()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = "en-US"

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const results = Array.from(event.results)
      const text = results.map(r => r[0].transcript).join("")
      setTranscript(text)
    }

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)

    recognitionRef.current = recognition
    recognition.start()
  }, [])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      setListening(false)
    }
  }, [])

  const resetTranscript = useCallback(() => {
    setTranscript("")
  }, [])

  return {
    speaking,
    listening,
    transcript,
    supported,
    speakText,
    stopSpeaking,
    startListening,
    stopListening,
    resetTranscript,
  }
}

/**
 * Fuzzy-match a transcript string to the closest option label.
 * Returns the value of the best match, or null if no reasonable match.
 */
export function matchTranscriptToOption(
  transcript: string,
  options: { value: string; label: string }[]
): string | null {
  if (!transcript.trim()) return null
  const lower = transcript.toLowerCase().trim()

  let bestMatch: string | null = null
  let bestScore = 0

  for (const opt of options) {
    const optLower = opt.label.toLowerCase()
    const words = lower.split(/\s+/)
    let matchCount = 0
    for (const word of words) {
      if (word.length > 2 && optLower.includes(word)) matchCount++
    }
    const score = matchCount / Math.max(words.length, 1)
    if (score > bestScore && score > 0.2) {
      bestScore = score
      bestMatch = opt.value
    }
  }

  return bestMatch
}
