"use client"

import { useState } from "react"
import { CheckCircle2, Circle, Clock, Star, ChevronDown, ChevronUp, Lock, Sparkles, Target, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

function generateMilestones(results: typeof import("@/lib/biosensor-engine").BiosensorProvider extends never ? never : ReturnType<typeof useBiosensor>["assessmentResults"]) {
  const autismResult = results.find(r => r.type === "autism")
  const adhdResult = results.find(r => r.type === "adhd")

  const strengths = [...(autismResult?.strengths || []), ...(adhdResult?.strengths || [])].slice(0, 5)
  const areas = [...(autismResult?.areasToGrow || []), ...(adhdResult?.areasToGrow || [])].slice(0, 4)
  const actions = [...(autismResult?.suggestedActions || []), ...(adhdResult?.suggestedActions || [])].slice(0, 6)

  return {
    strengths,
    areas,
    milestones: [
      {
        id: "m1",
        title: "Self-Discovery Complete",
        description: "You have completed your assessments and understand your cognitive profile.",
        status: "completed" as const,
        category: "Foundation",
        tasks: [
          { id: "t1", label: "Complete Autism self-assessment", done: true },
          { id: "t2", label: "Complete ADHD self-assessment", done: true },
          { id: "t3", label: "Review your strengths profile", done: true },
        ],
      },
      {
        id: "m2",
        title: "Build Your Toolkit",
        description: "Develop personalized strategies based on your unique cognitive patterns.",
        status: "in-progress" as const,
        category: "Skills",
        tasks: actions.slice(0, 3).map((a, i) => ({ id: `t4${i}`, label: a, done: false })),
      },
      {
        id: "m3",
        title: "Strengthen Your Foundations",
        description: "Work on areas identified for growth and development.",
        status: "upcoming" as const,
        category: "Growth",
        tasks: areas.slice(0, 3).map((a, i) => ({ id: `t5${i}`, label: `Practice: ${a}`, done: false })),
      },
      {
        id: "m4",
        title: "Career Exploration",
        description: "Explore career paths that match your neurodivergent strengths.",
        status: "upcoming" as const,
        category: "Career",
        tasks: [
          { id: "t8", label: "Research strength-aligned careers", done: false },
          { id: "t9", label: "Connect with neurodivergent mentors", done: false },
          { id: "t10", label: "Try one skill-building project", done: false },
        ],
      },
      {
        id: "m5",
        title: "Launch and Thrive",
        description: "Take confident steps with your personalized support system.",
        status: "upcoming" as const,
        category: "Launch",
        tasks: [
          { id: "t14", label: "Set 90-day goals", done: false },
          { id: "t15", label: "Begin transition steps", done: false },
          { id: "t16", label: "Celebrate your progress", done: false },
        ],
      },
    ],
  }
}

function EngagementInsights() {
  const { behavioralMetrics, demoMode, deviceStatus } = useBiosensor()
  if (!demoMode || deviceStatus !== "connected") return null

  return (
    <Card className="border-primary/20 bg-calm/30">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-primary">Engagement Insights</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Engagement Level</span>
          <Badge variant="outline" className={cn(
            "capitalize",
            behavioralMetrics.engagementLevel === "high" && "border-success text-success",
            behavioralMetrics.engagementLevel === "medium" && "border-warning text-[#c4963a]",
            behavioralMetrics.engagementLevel === "low" && "border-danger text-danger",
          )}>
            {behavioralMetrics.engagementLevel}
          </Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Task Switching</span>
          <span className="text-xs text-foreground">{behavioralMetrics.taskSwitching > 3 ? "Frequent" : behavioralMetrics.taskSwitching > 1 ? "Moderate" : "Minimal"}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Focus Stability</span>
          <div className="flex items-center gap-2">
            <Progress value={behavioralMetrics.focusStability} className="w-16 h-1.5" />
            <span className="text-xs text-foreground">{behavioralMetrics.focusStability}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function LockedState() {
  return (
    <div className="flex flex-col items-center gap-6 py-12">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <Lock className="h-10 w-10 text-muted-foreground" />
      </div>
      <div className="flex flex-col items-center gap-2 text-center max-w-md">
        <h2 className="text-xl font-semibold text-foreground">Life Map Locked</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Complete both the Autism and ADHD assessments to unlock your personalized Life Map. Your map will be generated based on your unique cognitive profile.
        </p>
      </div>
      <Badge variant="outline" className="gap-1.5">
        <Lock className="h-3 w-3" />
        Assessment required
      </Badge>
    </div>
  )
}

export function LifeMapTab() {
  const { assessmentCompleted, assessmentResults, recordClick, recordTaskSwitch, adaptiveMode, stressLevel } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  if (!assessmentCompleted) {
    return <LockedState />
  }

  const { strengths, areas, milestones: initialMilestones } = generateMilestones(assessmentResults)

  return <LifeMapContent
    initialMilestones={initialMilestones}
    strengths={strengths}
    areas={areas}
    isStressed={isStressed}
    recordClick={recordClick}
    recordTaskSwitch={recordTaskSwitch}
  />
}

interface Milestone {
  id: string
  title: string
  description: string
  status: "completed" | "in-progress" | "upcoming"
  tasks: { id: string; label: string; done: boolean }[]
  category: string
}

function LifeMapContent({
  initialMilestones,
  strengths,
  areas,
  isStressed,
  recordClick,
  recordTaskSwitch,
}: {
  initialMilestones: Milestone[]
  strengths: string[]
  areas: string[]
  isStressed: boolean
  recordClick: () => void
  recordTaskSwitch: () => void
}) {
  const [milestones, setMilestones] = useState(initialMilestones)
  const [expandedId, setExpandedId] = useState<string | null>("m2")

  const totalTasks = milestones.flatMap(m => m.tasks).length
  const doneTasks = milestones.flatMap(m => m.tasks).filter(t => t.done).length
  const overallProgress = Math.round((doneTasks / totalTasks) * 100)

  const toggleTask = (milestoneId: string, taskId: string) => {
    recordClick()
    setMilestones(prev => prev.map(m => {
      if (m.id !== milestoneId) return m
      return {
        ...m,
        tasks: m.tasks.map(t => t.id === taskId ? { ...t, done: !t.done } : t),
      }
    }))
  }

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Your Personalized Life Map</h2>
          <span className="text-sm text-muted-foreground">{overallProgress}% complete</span>
        </div>
        <Progress value={overallProgress} />
      </div>

      {/* Strengths and Areas Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-success/20 bg-success/5">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-success" />
              <CardTitle className="text-sm text-success">Your Strengths</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-1.5">
              {strengths.map((s) => (
                <li key={s} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Star className="h-3 w-3 shrink-0 text-success" />
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-[#e9c46a]/20 bg-[#e9c46a]/5">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#c4963a]" />
              <CardTitle className="text-sm text-[#c4963a]">Areas to Develop</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-1.5">
              {areas.map((a) => (
                <li key={a} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Target className="h-3 w-3 shrink-0 text-[#c4963a]" />
                  {a}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <EngagementInsights />

      {/* Timeline */}
      <div className="flex flex-col gap-4">
        {milestones.map((milestone, index) => {
          const isExpanded = expandedId === milestone.id
          const mDone = milestone.tasks.filter(t => t.done).length
          const mTotal = milestone.tasks.length
          const mProgress = Math.round((mDone / mTotal) * 100)

          return (
            <div key={milestone.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  milestone.status === "completed" && "bg-success text-success-foreground",
                  milestone.status === "in-progress" && "bg-primary text-primary-foreground",
                  milestone.status === "upcoming" && "bg-muted text-muted-foreground",
                )}>
                  {milestone.status === "completed" ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : milestone.status === "in-progress" ? (
                    <Clock className="h-4 w-4" />
                  ) : (
                    <Circle className="h-4 w-4" />
                  )}
                </div>
                {index < milestones.length - 1 && (
                  <div className={cn(
                    "w-0.5 flex-1",
                    milestone.status === "completed" ? "bg-success/40" : "bg-border"
                  )} />
                )}
              </div>

              <Card className={cn(
                "flex-1 transition-shadow mb-2",
                milestone.status === "in-progress" && "border-primary/30 shadow-sm",
              )}>
                <CardHeader
                  className="cursor-pointer pb-2"
                  onClick={() => {
                    recordClick()
                    recordTaskSwitch()
                    setExpandedId(isExpanded ? null : milestone.id)
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base">{milestone.title}</CardTitle>
                        <Badge variant="outline" className="text-xs">{milestone.category}</Badge>
                      </div>
                      <CardDescription className="text-sm leading-relaxed">{milestone.description}</CardDescription>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Progress value={mProgress} className="h-1.5 flex-1" />
                    <span className="text-xs text-muted-foreground">{mDone}/{mTotal}</span>
                  </div>
                </CardHeader>
                {isExpanded && (
                  <CardContent className="flex flex-col gap-2 pt-0">
                    {milestone.tasks.map((task) => (
                      <button
                        key={task.id}
                        onClick={() => toggleTask(milestone.id, task.id)}
                        className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-left transition-colors hover:bg-muted/50"
                      >
                        {task.done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <span className={cn(
                          "text-sm",
                          task.done && "text-muted-foreground line-through"
                        )}>
                          {task.label}
                        </span>
                      </button>
                    ))}
                  </CardContent>
                )}
              </Card>
            </div>
          )
        })}
      </div>
    </div>
  )
}
