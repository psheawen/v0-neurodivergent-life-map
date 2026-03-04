"use client"

import { Brain, Activity, Compass, Sparkles, Shield } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"
import Link from "next/link"

const features = [
  {
    icon: Brain,
    title: "Cognitive Awareness",
    description: "Understand your focus patterns and cognitive rhythms through simulated biosensor monitoring.",
  },
  {
    icon: Activity,
    title: "Adaptive Interface",
    description: "The platform adapts in real-time to your stress and focus levels, simplifying when you need calm.",
  },
  {
    icon: Compass,
    title: "Life Navigation",
    description: "Map your journey with milestones designed around neurodivergent strengths and working styles.",
  },
  {
    icon: Shield,
    title: "Safe & Private",
    description: "Non-diagnostic, consent-driven. Your data stays in your hands with full control over features.",
  },
]

export function WelcomeTab() {
  const { adaptiveMode, stressLevel, cognitiveState, demoMode, deviceStatus, connectDevice } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  return (
    <div className={cn("flex flex-col gap-8", isStressed && "gap-12")}>
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Sparkles className="h-8 w-8 text-primary" />
        </div>
        <h1 className={cn(
          "text-3xl font-bold tracking-tight text-foreground text-balance",
          isStressed && "text-2xl"
        )}>
          Welcome to NeuroLife Map
        </h1>
        <p className="max-w-xl text-muted-foreground leading-relaxed">
          A biologically adaptive life-navigation platform designed for neurodivergent minds. 
          Discover your unique cognitive patterns and build a life path that works with your brain, not against it.
        </p>
      </div>

      {cognitiveState === "stable-focus" && adaptiveMode && (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="flex items-center gap-3 py-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success/20">
              <Sparkles className="h-4 w-4 text-success" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Deep Work Mode Available</p>
              <p className="text-xs text-muted-foreground">Your focus is stable. Great time to tackle challenging tasks.</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className={cn(
        "grid gap-4 md:grid-cols-2",
        isStressed && "grid-cols-1 md:grid-cols-1"
      )}>
        {features.map((feature) => {
          const Icon = feature.icon
          return (
            <Card key={feature.title} className="border-border/60 transition-shadow hover:shadow-md">
              <CardContent className="flex gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-medium text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="flex flex-col items-center gap-3">
        {demoMode && deviceStatus === "connected" ? (
          <>
            <Badge variant="outline" className="text-xs text-success border-success/40">
              Demo Mode Active
            </Badge>
            <p className="text-xs text-muted-foreground">
              Simulated biosensor data is streaming. Use the control panel in the bottom-right to trigger events.
            </p>
          </>
        ) : deviceStatus === "connecting" ? (
          <Button size="lg" disabled className="gap-2">
            <Activity className="h-4 w-4 animate-spin" />
            Connecting...
          </Button>
        ) : (
          <>
            <div className="flex flex-col items-center gap-2 sm:flex-row">
              <Button size="lg" className="gap-2" onClick={connectDevice}>
                <Sparkles className="h-4 w-4" />
                Start Demo Mode
              </Button>
              <Link href="/device">
                <Button size="lg" variant="outline" className="gap-2">
                  <Activity className="h-4 w-4" />
                  Device Settings
                </Button>
              </Link>
            </div>
            <p className="text-xs text-muted-foreground">
              No real hardware required. Click "Start Demo Mode" to simulate live biosensor data instantly.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
