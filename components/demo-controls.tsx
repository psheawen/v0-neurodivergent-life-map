"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, Zap, TrendingDown, AlertTriangle, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

export function DemoControls() {
  const { demoMode, triggerStressSpike, triggerDopamineDrop, triggerEmotionalOverload, resetToStable } = useBiosensor()
  const [expanded, setExpanded] = useState(true)

  if (!demoMode) return null

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className="w-72 border-primary/30 bg-card/95 shadow-lg backdrop-blur-sm">
        <CardHeader className="cursor-pointer pb-2" onClick={() => setExpanded(!expanded)}>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-primary">Simulation Control Panel</CardTitle>
            {expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronUp className="h-4 w-4 text-muted-foreground" />}
          </div>
        </CardHeader>
        {expanded && (
          <CardContent className="flex flex-col gap-2 pt-0">
            <Button
              size="sm"
              variant="outline"
              className="justify-start gap-2 border-danger/30 text-danger hover:bg-danger/10"
              onClick={triggerStressSpike}
            >
              <Zap className="h-4 w-4" />
              Trigger Stress Spike
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="justify-start gap-2 border-warning/30 text-[#c4963a] hover:bg-warning/10"
              onClick={triggerDopamineDrop}
            >
              <TrendingDown className="h-4 w-4" />
              Trigger Dopamine Drop
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="justify-start gap-2 border-danger/30 text-danger hover:bg-danger/10"
              onClick={triggerEmotionalOverload}
            >
              <AlertTriangle className="h-4 w-4" />
              Trigger Emotional Overload
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="justify-start gap-2 border-success/30 text-success hover:bg-success/10"
              onClick={resetToStable}
            >
              <RotateCcw className="h-4 w-4" />
              Reset to Stable Focus
            </Button>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Use these controls to simulate biosensor events for demonstration purposes.
            </p>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
