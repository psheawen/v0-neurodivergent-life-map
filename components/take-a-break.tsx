"use client"

import { useState, useEffect } from "react"
import { Coffee, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useBiosensor } from "@/lib/biosensor-engine"

export function TakeABreak() {
  const { stressLevel, adaptiveMode, cognitiveState } = useBiosensor()
  const [dismissed, setDismissed] = useState(false)
  const [wasStressed, setWasStressed] = useState(false)

  // Reset dismissal when stress goes back down
  useEffect(() => {
    if (stressLevel !== "high") {
      setDismissed(false)
      setWasStressed(false)
    } else if (!wasStressed) {
      setWasStressed(true)
      setDismissed(false)
    }
  }, [stressLevel, wasStressed])

  if (
    !adaptiveMode ||
    stressLevel !== "high" ||
    cognitiveState === "emotional-overload" || // breathing exercise handles this
    dismissed
  ) {
    return null
  }

  return (
    <div className="fixed bottom-20 left-4 z-50 sm:bottom-4 sm:left-4">
      <Card className="max-w-xs border-warning/30 bg-card/95 shadow-lg backdrop-blur-sm">
        <CardContent className="flex items-start gap-3 py-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warning/20">
            <Coffee className="h-4 w-4 text-[#c4963a]" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-foreground">Take a Break</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Stress levels are elevated. A short pause can help restore focus and clarity.
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="text-xs" onClick={() => setDismissed(true)}>
                Not now
              </Button>
              <Button size="sm" className="text-xs" onClick={() => setDismissed(true)}>
                Taking a break
              </Button>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="shrink-0 h-6 w-6" onClick={() => setDismissed(true)} aria-label="Dismiss">
            <X className="h-3.5 w-3.5" />
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
