"use client"

import { useMemo } from "react"
import { Activity, Brain, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { NavHeader } from "@/components/nav-header"
import { DemoControls } from "@/components/demo-controls"
import { BreathingExercise } from "@/components/breathing-exercise"
import { MedicationAdvisory } from "@/components/medication-advisory"
import { EthicsBanner } from "@/components/ethics-banner"
import { TakeABreak } from "@/components/take-a-break"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart,
} from "recharts"

function StressLevelBadge({ level }: { level: string }) {
  const config: Record<string, { className: string }> = {
    low: { className: "bg-success/20 text-success" },
    moderate: { className: "bg-warning/20 text-[#c4963a]" },
    high: { className: "bg-danger/20 text-danger" },
  }
  return <Badge className={cn("text-xs capitalize", config[level]?.className)}>{level}</Badge>
}

function CognitiveStateCard({ state }: { state: string }) {
  const config: Record<string, { icon: typeof Activity; label: string; description: string; className: string }> = {
    "stable-focus": {
      icon: Brain,
      label: "Stable Focus",
      description: "Your cognitive metrics are within a healthy range. Good time for focused work.",
      className: "border-success/30 bg-success/5",
    },
    "stress-rising": {
      icon: TrendingUp,
      label: "Stress Rising",
      description: "Cortisol levels are elevated. Consider a short break or calming activity.",
      className: "border-warning/30 bg-warning/5",
    },
    "attention-decline": {
      icon: TrendingDown,
      label: "Attention Decline Predicted",
      description: "Dopamine levels are dropping. Engagement may decrease. Try a stimulating break.",
      className: "border-[#e9c46a]/30 bg-[#e9c46a]/5",
    },
    "emotional-overload": {
      icon: AlertTriangle,
      label: "Emotional Overload Risk",
      description: "High cortisol combined with unstable dopamine. Grounding exercises recommended.",
      className: "border-danger/30 bg-danger/5",
    },
  }
  const c = config[state]
  const Icon = c.icon

  return (
    <Card className={cn("transition-colors", c.className)}>
      <CardContent className="flex items-center gap-4 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card">
          <Icon className="h-5 w-5 text-foreground" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">{c.label}</p>
          <p className="text-xs text-muted-foreground leading-relaxed">{c.description}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default function PhysiologyDashboard() {
  const {
    demoMode, deviceStatus, dopamine, cortisol, bioHistory,
    cognitiveState, stressLevel, adaptiveMode, connectDevice,
  } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  const chartData = useMemo(() => {
    return bioHistory.map((point, i) => ({
      index: i,
      time: new Date(point.time).toLocaleTimeString([], { minute: "2-digit", second: "2-digit" }),
      dopamine: Math.round(point.dopamine),
      cortisol: Math.round(point.cortisol),
    }))
  }, [bioHistory])

  const isActive = demoMode && deviceStatus === "connected"

  console.log("[v0] Physiology page - demoMode:", demoMode, "deviceStatus:", deviceStatus, "isActive:", isActive, "bioHistory length:", bioHistory.length, "dopamine:", dopamine, "cortisol:", cortisol)

  return (
    <div className={cn("min-h-screen bg-background transition-all duration-500", isStressed && "bg-calm")}>
      <EthicsBanner />
      <NavHeader />

      <main className={cn("mx-auto max-w-5xl px-4 py-8", isStressed && "max-w-3xl py-12")}>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-foreground">Physiological Insights</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Real-time simulated dopamine and cortisol monitoring with cognitive state detection.
            </p>
          </div>

          {!isActive ? (
            <Card className="border-border">
              <CardContent className="flex flex-col items-center gap-4 py-12">
                <Activity className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground text-center">
                  Connect your device and enable demo mode to see live physiological data.
                </p>
                {deviceStatus === "connecting" ? (
                  <Button disabled className="gap-2">
                    <Activity className="h-4 w-4 animate-spin" />
                    Connecting...
                  </Button>
                ) : (
                  <Button className="gap-2" onClick={connectDevice}>
                    <Activity className="h-4 w-4" />
                    Start Demo Mode
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <>
              <CognitiveStateCard state={cognitiveState} />

              <div className="grid gap-4 sm:grid-cols-3">
                <Card>
                  <CardContent className="py-4">
                    <span className="text-xs text-muted-foreground">Dopamine</span>
                    <p className="text-2xl font-bold text-chart-1">{Math.round(dopamine)}</p>
                    <span className="text-xs text-muted-foreground">Baseline: 60-70</span>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="py-4">
                    <span className="text-xs text-muted-foreground">Cortisol</span>
                    <p className="text-2xl font-bold text-chart-2">{Math.round(cortisol)}</p>
                    <span className="text-xs text-muted-foreground">Baseline: 25-40</span>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="py-4">
                    <span className="text-xs text-muted-foreground">Stress Level</span>
                    <div className="mt-1"><StressLevelBadge level={stressLevel} /></div>
                    <span className="text-xs text-muted-foreground mt-1 block">Based on cortisol</span>
                  </CardContent>
                </Card>
              </div>

              {/* Dopamine Chart */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Dopamine Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="dopamineGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="time" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--card)",
                            border: "1px solid var(--border)",
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                        />
                        <ReferenceLine y={65} stroke="var(--muted-foreground)" strokeDasharray="3 3" label={{ value: "Baseline", fontSize: 10, fill: "var(--muted-foreground)" }} />
                        <Area type="monotone" dataKey="dopamine" stroke="var(--chart-1)" fill="url(#dopamineGrad)" strokeWidth={2} dot={false} isAnimationActive animationDuration={300} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Cortisol Chart */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Cortisol Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="cortisolGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="time" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--card)",
                            border: "1px solid var(--border)",
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                        />
                        <ReferenceLine y={32} stroke="var(--muted-foreground)" strokeDasharray="3 3" label={{ value: "Baseline", fontSize: 10, fill: "var(--muted-foreground)" }} />
                        <Area type="monotone" dataKey="cortisol" stroke="var(--chart-2)" fill="url(#cortisolGrad)" strokeWidth={2} dot={false} isAnimationActive animationDuration={300} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50 bg-calm/30">
                <CardContent className="py-3">
                  <p className="text-xs text-muted-foreground text-center leading-relaxed">
                    Data updates every 3 seconds. Charts display the last 60 data points (~3 minutes). All values are simulated for demonstration purposes. No medical conclusions should be drawn.
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>

      <TakeABreak />
      <BreathingExercise />
      <MedicationAdvisory />
      <DemoControls />
    </div>
  )
}
