"use client"

import { useMemo } from "react"
import { Clock, TrendingDown, AlertTriangle, Zap, BarChart3, Activity } from "lucide-react"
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

const hourLabels = [
  "6am", "7am", "8am", "9am", "10am", "11am", "12pm",
  "1pm", "2pm", "3pm", "4pm", "5pm", "6pm", "7pm", "8pm",
]

interface CorrelationInsight {
  icon: typeof Activity
  title: string
  description: string
  severity: "info" | "warning" | "danger"
}

function getCorrelationInsights(
  dopamine: number,
  cortisol: number,
  engagement: string,
  taskSwitching: number
): CorrelationInsight[] {
  const insights: CorrelationInsight[] = []

  if (dopamine < 40 && (engagement === "low" || engagement === "medium")) {
    insights.push({
      icon: TrendingDown,
      title: "Engagement Drop Detected",
      description: "Dopamine levels are low and engagement is decreasing. Consider taking a stimulating break or switching to a high-interest task.",
      severity: "warning",
    })
  }

  if (cortisol > 60 && taskSwitching > 2) {
    insights.push({
      icon: AlertTriangle,
      title: "Cognitive Overload Risk",
      description: "Elevated cortisol combined with frequent task switching suggests cognitive overload. Try focusing on a single task or taking a calming break.",
      severity: "danger",
    })
  }

  if (dopamine > 55 && cortisol < 45 && engagement === "high") {
    insights.push({
      icon: Zap,
      title: "Peak Performance Window",
      description: "Your biomarkers and behavior indicate an optimal focus state. Great time for challenging or creative work.",
      severity: "info",
    })
  }

  if (insights.length === 0) {
    insights.push({
      icon: BarChart3,
      title: "Monitoring Active",
      description: "Your behavioral and biomarker patterns are within normal ranges. Continue as you are.",
      severity: "info",
    })
  }

  return insights
}

function FocusTimeline({ optimalHours }: { optimalHours: number[] }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-foreground">Your Optimal Focus Window</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">
        Based on simulated patterns, these are your predicted high-performance hours.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {hourLabels.map((label, i) => {
          const hour = i + 6
          const isOptimal = optimalHours.includes(hour)
          return (
            <div
              key={label}
              className={cn(
                "flex flex-col items-center gap-1 rounded-lg border px-2.5 py-2 transition-colors",
                isOptimal
                  ? "border-primary/40 bg-primary/10"
                  : "border-border bg-card"
              )}
            >
              <div className={cn(
                "h-6 w-2 rounded-full",
                isOptimal ? "bg-primary" : "bg-muted"
              )} />
              <span className={cn(
                "text-xs",
                isOptimal ? "font-medium text-primary" : "text-muted-foreground"
              )}>
                {label}
              </span>
            </div>
          )
        })}
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        Consider scheduling demanding tasks during highlighted hours. Light tasks work well outside these windows.
      </p>
    </div>
  )
}

function TaskReorderSuggestion() {
  const suggestions = [
    { time: "9:00 AM", task: "Deep work / Complex problem solving", type: "primary" },
    { time: "10:30 AM", task: "Creative brainstorming", type: "primary" },
    { time: "12:00 PM", task: "Light admin tasks / Lunch break", type: "neutral" },
    { time: "2:00 PM", task: "Collaborative work / Meetings", type: "primary" },
    { time: "3:30 PM", task: "Review and planning", type: "primary" },
    { time: "5:00 PM", task: "Wind-down tasks / Journaling", type: "neutral" },
  ]

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-foreground">Suggested Task Schedule</h3>
      <div className="flex flex-col gap-2">
        {suggestions.map(s => (
          <div key={s.time} className="flex items-center gap-3 rounded-lg border border-border p-3">
            <div className={cn(
              "flex h-2 w-2 shrink-0 rounded-full",
              s.type === "primary" ? "bg-primary" : "bg-muted-foreground"
            )} />
            <span className="text-xs font-medium text-muted-foreground w-16">{s.time}</span>
            <span className="text-sm text-foreground">{s.task}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function FocusInsightsPage() {
  const {
    demoMode, deviceStatus, dopamine, cortisol, behavioralMetrics,
    optimalFocusHours, adaptiveMode, stressLevel, connectDevice,
  } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"
  const isActive = demoMode && deviceStatus === "connected"

  console.log("[v0] Focus page - demoMode:", demoMode, "deviceStatus:", deviceStatus, "isActive:", isActive)

  const insights = useMemo(() => {
    if (!isActive) return []
    return getCorrelationInsights(dopamine, cortisol, behavioralMetrics.engagementLevel, behavioralMetrics.taskSwitching)
  }, [isActive, dopamine, cortisol, behavioralMetrics.engagementLevel, behavioralMetrics.taskSwitching])

  return (
    <div className={cn("min-h-screen bg-background transition-all duration-500", isStressed && "bg-calm")}>
      <EthicsBanner />
      <NavHeader />

      <main className={cn("mx-auto max-w-4xl px-4 py-8", isStressed && "max-w-2xl py-12")}>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-foreground">Focus Insights</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Behavioral and biomarker correlation analysis with focus window prediction.
            </p>
          </div>

          {!isActive ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 py-12">
                <BarChart3 className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground text-center">
                  Connect your device and enable demo mode to see focus insights.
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
              {/* Correlation Insights */}
              <div className="flex flex-col gap-3">
                {insights.map((insight) => {
                  const Icon = insight.icon
                  return (
                    <Card
                      key={insight.title}
                      className={cn(
                        "transition-colors",
                        insight.severity === "info" && "border-primary/20 bg-primary/5",
                        insight.severity === "warning" && "border-warning/30 bg-warning/5",
                        insight.severity === "danger" && "border-danger/30 bg-danger/5",
                      )}
                    >
                      <CardContent className="flex items-start gap-4 py-4">
                        <div className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                          insight.severity === "info" && "bg-primary/10",
                          insight.severity === "warning" && "bg-warning/10",
                          insight.severity === "danger" && "bg-danger/10",
                        )}>
                          <Icon className={cn(
                            "h-4 w-4",
                            insight.severity === "info" && "text-primary",
                            insight.severity === "warning" && "text-[#c4963a]",
                            insight.severity === "danger" && "text-danger",
                          )} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{insight.title}</p>
                          <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{insight.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {/* Behavioral Metrics Summary */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Current Behavioral Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="flex flex-col gap-1 rounded-lg border border-border p-3">
                      <span className="text-xs text-muted-foreground">Engagement</span>
                      <Badge variant="outline" className={cn(
                        "w-fit capitalize",
                        behavioralMetrics.engagementLevel === "high" && "border-success text-success",
                        behavioralMetrics.engagementLevel === "medium" && "border-warning text-[#c4963a]",
                        behavioralMetrics.engagementLevel === "low" && "border-danger text-danger",
                      )}>
                        {behavioralMetrics.engagementLevel}
                      </Badge>
                    </div>
                    <div className="flex flex-col gap-1 rounded-lg border border-border p-3">
                      <span className="text-xs text-muted-foreground">Task Switching</span>
                      <span className="text-sm font-medium text-foreground">
                        {behavioralMetrics.taskSwitching > 3 ? "Frequent" : behavioralMetrics.taskSwitching > 1 ? "Moderate" : "Minimal"}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 rounded-lg border border-border p-3">
                      <span className="text-xs text-muted-foreground">Idle Time</span>
                      <span className="text-sm font-medium text-foreground">{behavioralMetrics.idleTime}s</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Optimal Focus Window */}
              <Card>
                <CardContent className="py-5">
                  <FocusTimeline optimalHours={optimalFocusHours} />
                </CardContent>
              </Card>

              {/* Task Reorder Suggestion */}
              <Card>
                <CardContent className="py-5">
                  <TaskReorderSuggestion />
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
