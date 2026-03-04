"use client"

import { Lock, ClipboardList, Sparkles, TrendingUp, Target, CheckCircle2, Circle, Star } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useAppProgress, type AssessmentResult } from "@/lib/app-progress"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

// --- Locked state ---

function LockedLifeMap() {
  return (
    <div className="flex flex-col items-center gap-6 py-12 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <Lock className="h-8 w-8 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-2 max-w-md">
        <h2 className="text-xl font-semibold text-foreground">Your Life Map is Waiting</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Complete at least one self-assessment to unlock your personalized Life Map. It will show your strengths, areas to develop, and a guided action plan based on your unique profile.
        </p>
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <ClipboardList className="h-4 w-4" />
        <span>Go to the Assessment tab to get started</span>
      </div>
    </div>
  )
}

// --- Generate personalized map content ---

interface MapNode {
  id: string
  title: string
  description: string
  icon: typeof Sparkles
  items: string[]
  status: "highlight" | "standard" | "action"
}

function generateMapNodes(autism: AssessmentResult | null, adhd: AssessmentResult | null): MapNode[] {
  const allStrengths = [...(autism?.strengths ?? []), ...(adhd?.strengths ?? [])]
  const uniqueStrengths = [...new Set(allStrengths)]
  const allAreas = [...(autism?.areasToGrow ?? []), ...(adhd?.areasToGrow ?? [])]
  const uniqueAreas = [...new Set(allAreas)]
  const allActions = [...(autism?.suggestedActions ?? []), ...(adhd?.suggestedActions ?? [])]
  const uniqueActions = [...new Set(allActions)]

  const nodes: MapNode[] = []

  // Profile summary node
  const profileParts: string[] = []
  if (autism) profileParts.push(`Autism: ${autism.label}`)
  if (adhd) profileParts.push(`ADHD: ${adhd.label}`)
  nodes.push({
    id: "profile",
    title: "Your Profile",
    description: "Your self-assessment results at a glance.",
    icon: Star,
    items: profileParts,
    status: "highlight",
  })

  // Strengths node
  nodes.push({
    id: "strengths",
    title: "Your Strengths",
    description: "These are the qualities that make you unique and capable.",
    icon: Sparkles,
    items: uniqueStrengths.slice(0, 6),
    status: "highlight",
  })

  // Areas to grow node
  nodes.push({
    id: "growth",
    title: "Areas to Develop",
    description: "Gentle areas where targeted strategies can help you flourish.",
    icon: TrendingUp,
    items: uniqueAreas.slice(0, 5),
    status: "standard",
  })

  // Short-term actions
  const shortTerm = uniqueActions.slice(0, 3)
  if (shortTerm.length > 0) {
    nodes.push({
      id: "short-term",
      title: "First Steps",
      description: "Start with these approachable actions in the coming weeks.",
      icon: Target,
      items: shortTerm,
      status: "action",
    })
  }

  // Medium-term actions
  const medTerm = uniqueActions.slice(3, 6)
  if (medTerm.length > 0) {
    nodes.push({
      id: "medium-term",
      title: "Building Momentum",
      description: "Continue your journey with these next-level steps.",
      icon: Target,
      items: medTerm,
      status: "action",
    })
  }

  // Long-term vision
  nodes.push({
    id: "vision",
    title: "Your Path Forward",
    description: "Keep growing at your own pace. Every step matters.",
    icon: CheckCircle2,
    items: [
      "Revisit your assessments as you grow and change",
      "Explore the Pathways tab for structured journeys",
      "Connect with stories of others who share your experience",
    ],
    status: "standard",
  })

  return nodes
}

// --- Personalized map view ---

function PersonalizedLifeMap() {
  const { autismResult, adhdResult } = useAppProgress()
  const { adaptiveMode, stressLevel } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  const nodes = generateMapNodes(autismResult, adhdResult)

  const completedAssessments = [autismResult, adhdResult].filter(Boolean).length
  const overallProgress = Math.round((completedAssessments / 2) * 100)

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Your Life Map</h2>
          <Badge variant="outline" className="text-xs">
            {completedAssessments}/2 assessments
          </Badge>
        </div>
        <Progress value={overallProgress} />
        <p className="text-sm text-muted-foreground leading-relaxed">
          A personalized journey map based on your self-assessment results.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {nodes.map((node, index) => {
          const Icon = node.icon
          return (
            <div key={node.id} className="flex gap-4">
              {/* Timeline */}
              <div className="flex flex-col items-center">
                <div className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                  node.status === "highlight" && "bg-success text-success-foreground",
                  node.status === "standard" && "bg-primary text-primary-foreground",
                  node.status === "action" && "bg-accent text-accent-foreground",
                )}>
                  <Icon className="h-4 w-4" />
                </div>
                {index < nodes.length - 1 && (
                  <div className={cn(
                    "w-0.5 flex-1 min-h-4",
                    node.status === "highlight" ? "bg-success/30" : "bg-border"
                  )} />
                )}
              </div>

              {/* Content */}
              <Card className={cn(
                "flex-1 mb-2 transition-shadow",
                node.status === "highlight" && "border-success/30 bg-success/5",
                node.status === "action" && "border-accent/30",
              )}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{node.title}</CardTitle>
                  <p className="text-sm text-muted-foreground leading-relaxed">{node.description}</p>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-2">
                    {node.items.map(item => (
                      <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                        {node.status === "action" ? (
                          <Circle className="h-3.5 w-3.5 shrink-0 text-accent mt-0.5" />
                        ) : (
                          <div className={cn(
                            "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                            node.status === "highlight" ? "bg-success" : "bg-primary"
                          )} />
                        )}
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// --- Main export ---

export function LifeMapTab() {
  const { assessmentCompleted } = useAppProgress()

  if (!assessmentCompleted) {
    return <LockedLifeMap />
  }

  return <PersonalizedLifeMap />
}
