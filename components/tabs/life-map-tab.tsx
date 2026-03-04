"use client"

import { useState } from "react"
import { CheckCircle2, Circle, Clock, Star, ChevronDown, ChevronUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

interface Milestone {
  id: string
  title: string
  description: string
  status: "completed" | "in-progress" | "upcoming"
  tasks: { id: string; label: string; done: boolean }[]
  category: string
}

const initialMilestones: Milestone[] = [
  {
    id: "m1",
    title: "Self-Discovery",
    description: "Understand your neurodivergent profile, strengths, and preferred working styles.",
    status: "completed",
    category: "Foundation",
    tasks: [
      { id: "t1", label: "Complete self-assessment", done: true },
      { id: "t2", label: "Identify top 3 strengths", done: true },
      { id: "t3", label: "Map sensory preferences", done: true },
    ],
  },
  {
    id: "m2",
    title: "Build Your Toolkit",
    description: "Develop personalized strategies and tools that support your cognitive patterns.",
    status: "in-progress",
    category: "Skills",
    tasks: [
      { id: "t4", label: "Set up focus environment", done: true },
      { id: "t5", label: "Create morning routine", done: true },
      { id: "t6", label: "Establish break strategies", done: false },
      { id: "t7", label: "Try 3 productivity techniques", done: false },
    ],
  },
  {
    id: "m3",
    title: "Career Exploration",
    description: "Explore career paths that align with your neurodivergent strengths.",
    status: "upcoming",
    category: "Career",
    tasks: [
      { id: "t8", label: "Research strength-aligned careers", done: false },
      { id: "t9", label: "Connect with neurodivergent mentors", done: false },
      { id: "t10", label: "Try one skill-building project", done: false },
    ],
  },
  {
    id: "m4",
    title: "Community & Support",
    description: "Build a support network and connect with the neurodivergent community.",
    status: "upcoming",
    category: "Social",
    tasks: [
      { id: "t11", label: "Join a support group", done: false },
      { id: "t12", label: "Find an accountability partner", done: false },
      { id: "t13", label: "Share your story", done: false },
    ],
  },
  {
    id: "m5",
    title: "Launch & Thrive",
    description: "Take confident steps toward your goals with your personalized support system.",
    status: "upcoming",
    category: "Growth",
    tasks: [
      { id: "t14", label: "Set 90-day goals", done: false },
      { id: "t15", label: "Begin career transition steps", done: false },
      { id: "t16", label: "Celebrate your progress", done: false },
    ],
  },
]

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

export function LifeMapTab() {
  const [milestones, setMilestones] = useState(initialMilestones)
  const [expandedId, setExpandedId] = useState<string | null>("m2")
  const { recordClick, recordTaskSwitch, adaptiveMode, stressLevel } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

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
          <h2 className="text-xl font-semibold text-foreground">Your Life Map</h2>
          <span className="text-sm text-muted-foreground">{overallProgress}% complete</span>
        </div>
        <Progress value={overallProgress} />
      </div>

      <EngagementInsights />

      <div className="flex flex-col gap-4">
        {milestones.map((milestone, index) => {
          const isExpanded = expandedId === milestone.id
          const mDone = milestone.tasks.filter(t => t.done).length
          const mTotal = milestone.tasks.length
          const mProgress = Math.round((mDone / mTotal) * 100)

          return (
            <div key={milestone.id} className="flex gap-4">
              {/* Timeline line */}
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

              {/* Content */}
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
                      <p className="text-sm text-muted-foreground leading-relaxed">{milestone.description}</p>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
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
