"use client"

import { useState, useMemo } from "react"
import {
  CheckCircle2,
  Circle,
  Star,
  ChevronDown,
  ChevronUp,
  Lock,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  Volume2,
  VolumeX,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useBiosensor } from "@/lib/biosensor-engine"
import { useAssessment } from "@/lib/assessment-context"
import { useVoice } from "@/hooks/use-voice"
import { cn } from "@/lib/utils"

/* ───── Locked state ───── */

function LockedLifeMap() {
  return (
    <div className="flex flex-col items-center gap-6 py-12 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <Lock className="h-10 w-10 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">
          Your Life Map Awaits
        </h2>
        <p className="max-w-md text-sm text-muted-foreground leading-relaxed">
          Complete both the Autism and ADHD assessments to unlock your personalized Life Map.
          Your map will be tailored to your unique strengths, growth areas, and recommended actions.
        </p>
      </div>
      <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-muted/30 p-4 max-w-sm">
        <Sparkles className="h-5 w-5 text-primary shrink-0" />
        <p className="text-sm text-muted-foreground text-left">
          Go to the Assessment tab to get started. Each assessment takes about 5 minutes.
        </p>
      </div>
    </div>
  )
}

/* ───── Types ───── */

interface LifeMapNode {
  id: string
  title: string
  description: string
  icon: "star" | "target" | "trend"
  items: { id: string; label: string; done: boolean }[]
  category: "strength" | "growth" | "action"
}

/* ───── Generate personalized data ───── */

function generateLifeMap(
  autismStrengths: string[],
  adhdStrengths: string[],
  autismGrow: string[],
  adhdGrow: string[],
  autismActions: string[],
  adhdActions: string[],
): LifeMapNode[] {
  const nodes: LifeMapNode[] = []

  // Strengths node
  const allStrengths = [...new Set([...autismStrengths, ...adhdStrengths])]
  nodes.push({
    id: "strengths",
    title: "Your Combined Strengths",
    description: "These are your superpowers -- the qualities that make you uniquely capable.",
    icon: "star",
    category: "strength",
    items: allStrengths.map((s, i) => ({
      id: `str-${i}`,
      label: s,
      done: false,
    })),
  })

  // Growth areas node
  const allGrow = [...new Set([...autismGrow, ...adhdGrow])]
  nodes.push({
    id: "growth",
    title: "Areas to Develop",
    description: "These are areas where targeted strategies can make a meaningful difference.",
    icon: "trend",
    category: "growth",
    items: allGrow.map((g, i) => ({
      id: `grow-${i}`,
      label: g,
      done: false,
    })),
  })

  // Autism-specific actions
  nodes.push({
    id: "autism-actions",
    title: "Autism-Informed Actions",
    description: "Practical steps drawn from your autism assessment profile.",
    icon: "target",
    category: "action",
    items: autismActions.map((a, i) => ({
      id: `aact-${i}`,
      label: a,
      done: false,
    })),
  })

  // ADHD-specific actions
  nodes.push({
    id: "adhd-actions",
    title: "ADHD-Informed Actions",
    description: "Practical steps drawn from your ADHD assessment profile.",
    icon: "target",
    category: "action",
    items: adhdActions.map((a, i) => ({
      id: `dact-${i}`,
      label: a,
      done: false,
    })),
  })

  // Integration milestone
  nodes.push({
    id: "integration",
    title: "Bringing It All Together",
    description: "Final milestone: integrating your strengths into daily life and long-term goals.",
    icon: "star",
    category: "action",
    items: [
      { id: "int-1", label: "Review your strengths weekly and notice when you use them", done: false },
      { id: "int-2", label: "Build one daily routine that honours both your autism and ADHD needs", done: false },
      { id: "int-3", label: "Share your profile with someone you trust for accountability", done: false },
      { id: "int-4", label: "Revisit and retake assessments as you grow and change", done: false },
    ],
  })

  return nodes
}

/* ───── Icon helper ───── */

function NodeIcon({ type, className }: { type: "star" | "target" | "trend"; className?: string }) {
  if (type === "star") return <Star className={className} />
  if (type === "target") return <Target className={className} />
  return <TrendingUp className={className} />
}

/* ───── Engagement Insights (preserved from original) ───── */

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

/* ───── Main component ───── */

export function LifeMapTab() {
  const { bothCompleted, autismResult, adhdResult } = useAssessment()
  const { recordClick, adaptiveMode, stressLevel } = useBiosensor()
  const { speaking, supported, speakText, stopSpeaking } = useVoice()
  const isStressed = adaptiveMode && stressLevel === "high"

  const initialNodes = useMemo(() => {
    if (!autismResult || !adhdResult) return []
    return generateLifeMap(
      autismResult.strengths,
      adhdResult.strengths,
      autismResult.areasToGrow,
      adhdResult.areasToGrow,
      autismResult.suggestedActions,
      adhdResult.suggestedActions,
    )
  }, [autismResult, adhdResult])

  const [nodes, setNodes] = useState<LifeMapNode[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // Sync nodes when initialNodes change (assessment completion)
  const [prevInit, setPrevInit] = useState<LifeMapNode[]>([])
  if (initialNodes !== prevInit && initialNodes.length > 0) {
    setPrevInit(initialNodes)
    setNodes(initialNodes)
    setExpandedId(initialNodes[0]?.id ?? null)
  }

  if (!bothCompleted) {
    return <LockedLifeMap />
  }

  const totalItems = nodes.flatMap(n => n.items).length
  const doneItems = nodes.flatMap(n => n.items).filter(i => i.done).length
  const overallProgress = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0

  const toggleItem = (nodeId: string, itemId: string) => {
    recordClick()
    setNodes(prev => prev.map(n => {
      if (n.id !== nodeId) return n
      return {
        ...n,
        items: n.items.map(i => i.id === itemId ? { ...i, done: !i.done } : i),
      }
    }))
  }

  const readNode = (node: LifeMapNode) => {
    const text = `${node.title}. ${node.description}. Items: ${node.items.map(i => i.label).join(". ")}`
    speakText(text)
  }

  const categoryColors = {
    strength: "bg-success text-success-foreground",
    growth: "bg-warning text-warning-foreground",
    action: "bg-primary text-primary-foreground",
  }

  const categoryBorder = {
    strength: "border-success/30",
    growth: "border-warning/30",
    action: "border-primary/30",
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

      {/* Profile summary */}
      {autismResult && adhdResult && (
        <div className="flex flex-wrap gap-3">
          <Badge className="bg-primary/10 text-primary border-0 px-3 py-1">
            {autismResult.profile}
          </Badge>
          <Badge className="bg-accent/10 text-accent border-0 px-3 py-1">
            {adhdResult.profile}
          </Badge>
        </div>
      )}

      <EngagementInsights />

      {/* Timeline */}
      <div className="flex flex-col gap-4">
        {nodes.map((node, index) => {
          const isExpanded = expandedId === node.id
          const nDone = node.items.filter(i => i.done).length
          const nTotal = node.items.length
          const nProgress = Math.round((nDone / nTotal) * 100)

          return (
            <div key={node.id} className="flex gap-4">
              {/* Timeline connector */}
              <div className="flex flex-col items-center">
                <div className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  categoryColors[node.category],
                )}>
                  <NodeIcon type={node.icon} className="h-4 w-4" />
                </div>
                {index < nodes.length - 1 && (
                  <div className={cn(
                    "w-0.5 flex-1",
                    nProgress === 100 ? "bg-success/40" : "bg-border"
                  )} />
                )}
              </div>

              {/* Card */}
              <Card className={cn(
                "flex-1 transition-shadow mb-2",
                isExpanded && categoryBorder[node.category],
              )}>
                <CardHeader
                  className="cursor-pointer pb-2"
                  onClick={() => {
                    recordClick()
                    setExpandedId(isExpanded ? null : node.id)
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-base">{node.title}</CardTitle>
                        <Badge variant="outline" className="text-xs capitalize">{node.category}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{node.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {supported.tts && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={(e) => {
                            e.stopPropagation()
                            speaking ? stopSpeaking() : readNode(node)
                          }}
                          aria-label={speaking ? "Stop reading" : "Listen to section"}
                        >
                          {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                        </Button>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Progress value={nProgress} className="h-1.5 flex-1" />
                    <span className="text-xs text-muted-foreground">{nDone}/{nTotal}</span>
                  </div>
                </CardHeader>
                {isExpanded && (
                  <CardContent className="flex flex-col gap-2 pt-0">
                    {node.items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => toggleItem(node.id, item.id)}
                        className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-left transition-colors hover:bg-muted/50"
                      >
                        {item.done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <span className={cn(
                          "text-sm leading-relaxed",
                          item.done && "text-muted-foreground line-through"
                        )}>
                          {item.label}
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
