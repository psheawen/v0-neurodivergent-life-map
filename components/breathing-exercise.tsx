"use client"

import { useEffect, useState } from "react"
import { X, Wind } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useBiosensor } from "@/lib/biosensor-engine"

export function BreathingExercise() {
  const { showBreathingExercise, dismissBreathingExercise, adaptiveMode } = useBiosensor()
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale")
  const [count, setCount] = useState(4)

  useEffect(() => {
    if (!showBreathingExercise) return

    const durations = { inhale: 4, hold: 7, exhale: 8 }
    const nextPhase = { inhale: "hold" as const, hold: "exhale" as const, exhale: "inhale" as const }

    const interval = setInterval(() => {
      setCount(prev => {
        if (prev <= 1) {
          setPhase(p => {
            const next = nextPhase[p]
            setCount(durations[next])
            return next
          })
          return durations[nextPhase[phase]]
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [showBreathingExercise, phase])

  if (!showBreathingExercise || !adaptiveMode) return null

  const ringSize = phase === "inhale" ? "scale-110" : phase === "hold" ? "scale-100" : "scale-90"

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-md">
      <div className="relative flex flex-col items-center gap-8 p-12">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-0 right-0"
          onClick={dismissBreathingExercise}
          aria-label="Close breathing exercise"
        >
          <X className="h-5 w-5" />
        </Button>

        <Wind className="h-8 w-8 text-primary" />
        <h2 className="text-2xl font-semibold text-foreground">Grounding Moment</h2>
        <p className="text-center text-muted-foreground leading-relaxed">
          {"We noticed signs of emotional overload. Let's pause together."}
        </p>

        <div className={`flex h-48 w-48 items-center justify-center rounded-full border-4 border-primary/30 bg-calm transition-transform duration-1000 ease-in-out ${ringSize}`}>
          <div className="flex flex-col items-center gap-1">
            <span className="text-lg font-medium capitalize text-calm-foreground">{phase}</span>
            <span className="text-4xl font-bold text-primary">{count}</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">4-7-8 breathing technique</p>

        <div className="flex gap-3">
          <Button variant="outline" onClick={dismissBreathingExercise}>
            Skip for now
          </Button>
          <Button onClick={dismissBreathingExercise}>
            {"I'm feeling better"}
          </Button>
        </div>
      </div>
    </div>
  )
}
