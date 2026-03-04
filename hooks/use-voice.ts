"use client"

import { useState, useCallback, useRef } from "react"

export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1.0
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [])

  const stop = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [])

  return { speak, stop, isSpeaking }
}

interface SpeechRecognitionEvent {
  results: { [index: number]: { [index: number]: { transcript: string } } }
}

export function useSpeechToText() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState("")
  const recognitionRef = useRef<ReturnType<typeof createRecognition> | null>(null)

  const startListening = useCallback((onResult?: (text: string) => void) => {
    const recognition = createRecognition()
    if (!recognition) return

    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = "en-US"

    recognition.onstart = () => setIsListening(true)
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const text = event.results[0][0].transcript
      setTranscript(text)
      onResult?.(text)
    }
    recognition.onend = () => setIsListening(false)
    recognition.onerror = () => setIsListening(false)

    recognitionRef.current = recognition
    recognition.start()
  }, [])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  return { startListening, stopListening, isListening, transcript }
}

function createRecognition() {
  if (typeof window === "undefined") return null
  const SpeechRecognition = (window as unknown as Record<string, unknown>).SpeechRecognition ||
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition
  if (!SpeechRecognition) return null
  return new (SpeechRecognition as new () => ReturnType<typeof Object>)()
}

export function matchAnswerToOption(
  spokenText: string,
  options: { value: string; label: string }[]
): string | null {
  const lower = spokenText.toLowerCase().trim()
  let bestMatch: string | null = null
  let bestScore = 0

  for (const opt of options) {
    const optLower = opt.label.toLowerCase()
    const words = lower.split(/\s+/)
    let matchCount = 0
    for (const word of words) {
      if (word.length > 2 && optLower.includes(word)) matchCount++
    }
    const score = matchCount / words.length
    if (score > bestScore && score > 0.2) {
      bestScore = score
      bestMatch = opt.value
    }
  }

  // Also check for letter answers like "a", "b", "c", "d"
  if (!bestMatch) {
    const letterMatch = lower.match(/^(option\s+)?([a-d])$/i)
    if (letterMatch) {
      const letter = letterMatch[2].toLowerCase()
      const found = options.find(o => o.value === letter)
      if (found) bestMatch = found.value
    }
  }

  return bestMatch
}
