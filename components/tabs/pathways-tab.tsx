"use client"

import { useState } from "react"
import { GraduationCap, Star, Coins, Lock, CheckCircle2, ChevronDown, ChevronUp, Volume2, VolumeX, ArrowRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useBiosensor } from "@/lib/biosensor-engine"
import { useTextToSpeech } from "@/hooks/use-voice"
import { cn } from "@/lib/utils"

interface Phase {
  id: string
  title: string
  description: string
  requirements: string[]
  checklist: string[]
}

interface Pathway {
  id: string
  icon: typeof GraduationCap
  title: string
  description: string
  color: string
  colorBg: string
  phases: Phase[]
}

const pathways: Pathway[] = [
  {
    id: "education",
    icon: GraduationCap,
    title: "Education Pathway",
    description: "Navigate education systems with confidence. From entry requirements to support services.",
    color: "text-[#264653]",
    colorBg: "bg-[#264653]/10",
    phases: [
      {
        id: "edu-1",
        title: "Phase 1: Understanding Your Options",
        description: "Explore education pathways suited to your learning style.",
        requirements: [
          "Research local education providers with accessibility support",
          "Identify programs that offer flexible learning arrangements",
          "Check if prior learning recognition (RPL) is available",
        ],
        checklist: [
          "List 3 potential education providers",
          "Note accessibility and support services offered",
          "Check enrolment deadlines and requirements",
          "Contact student support for neurodivergent accommodations",
        ],
      },
      {
        id: "edu-2",
        title: "Phase 2: Entry Requirements",
        description: "Understand and prepare for entry into your chosen program.",
        requirements: [
          "Minimum academic requirements (varies by program)",
          "Supporting documentation for accessibility needs",
          "Personal statement or portfolio (if required)",
        ],
        checklist: [
          "Gather academic transcripts or certificates",
          "Prepare documentation of support needs",
          "Write personal statement draft",
          "Submit application with accommodation request",
        ],
      },
      {
        id: "edu-3",
        title: "Phase 3: Thriving in Education",
        description: "Build systems and supports for ongoing success.",
        requirements: [
          "Regular check-ins with disability support",
          "Established study routine",
          "Peer support network",
        ],
        checklist: [
          "Set up weekly study schedule with sensory breaks",
          "Register with disability support services",
          "Find a study buddy or support group",
          "Create a sensory toolkit for lecture environments",
        ],
      },
    ],
  },
  {
    id: "strength",
    icon: Star,
    title: "Strength Discovery",
    description: "Identify and develop your unique neurodivergent strengths into marketable skills.",
    color: "text-[#e9c46a]",
    colorBg: "bg-[#e9c46a]/10",
    phases: [
      {
        id: "str-1",
        title: "Phase 1: Strength Mapping",
        description: "Identify your natural cognitive strengths and interests.",
        requirements: [
          "Complete self-assessment to identify top strengths",
          "Reflect on activities where you lose track of time",
          "Ask trusted people what they see as your strengths",
        ],
        checklist: [
          "List your top 5 activities you enjoy most",
          "Identify patterns in your assessment results",
          "Write down 3 things others praise you for",
          "Match strengths to potential skill areas",
        ],
      },
      {
        id: "str-2",
        title: "Phase 2: Skill Development",
        description: "Turn your strengths into practical skills through structured practice.",
        requirements: [
          "Choose one primary strength to develop",
          "Find learning resources suited to your style",
          "Set micro-goals for weekly progress",
        ],
        checklist: [
          "Choose a free course or tutorial in your strength area",
          "Practice for 15-30 minutes daily",
          "Build a small project using your skill",
          "Track progress in a journal or app",
        ],
      },
      {
        id: "str-3",
        title: "Phase 3: Showcase and Apply",
        description: "Present your strengths to the world and begin applying them.",
        requirements: [
          "Portfolio or evidence of skill",
          "Updated resume highlighting neurodivergent strengths",
          "Practice communicating your value",
        ],
        checklist: [
          "Create a simple portfolio or showcase",
          "Update your resume with strengths-first language",
          "Practice a 30-second elevator pitch",
          "Apply to one opportunity using your skills",
        ],
      },
    ],
  },
  {
    id: "scholarship",
    icon: Coins,
    title: "Scholarship Journey",
    description: "Find and apply for funding opportunities designed for neurodivergent learners.",
    color: "text-primary",
    colorBg: "bg-primary/10",
    phases: [
      {
        id: "sch-1",
        title: "Phase 1: Research Opportunities",
        description: "Find scholarships, grants, and funding for neurodivergent students.",
        requirements: [
          "Search disability-specific scholarship databases",
          "Check university-specific support funding",
          "Look into government disability support payments",
        ],
        checklist: [
          "Search 3 scholarship databases for disability scholarships",
          "Check your university or TAFE for internal funding",
          "Look into NDIS or equivalent support funding",
          "Save all deadlines in a calendar",
        ],
      },
      {
        id: "sch-2",
        title: "Phase 2: Prepare Applications",
        description: "Build strong applications that highlight your unique perspective.",
        requirements: [
          "Personal statement about your neurodivergent journey",
          "Documentation of diagnosis or support needs",
          "Academic or character references",
        ],
        checklist: [
          "Write a draft personal statement",
          "Gather supporting documentation",
          "Request 2 references",
          "Review and polish all application materials",
        ],
      },
      {
        id: "sch-3",
        title: "Phase 3: Submit and Follow Up",
        description: "Submit your applications and prepare for outcomes.",
        requirements: [
          "All materials reviewed and complete",
          "Applications submitted before deadlines",
          "Backup plans identified",
        ],
        checklist: [
          "Submit all applications before deadlines",
          "Send confirmation emails where applicable",
          "Research alternative funding if needed",
          "Celebrate completing the process",
        ],
      },
    ],
  },
]

function PhaseDetail({ phase, isUnlocked, pathwayColor }: { phase: Phase; isUnlocked: boolean; pathwayColor: string }) {
  const [expanded, setExpanded] = useState(false)
  const { speak, stop, isSpeaking } = useTextToSpeech()

  const fullText = `${phase.title}. ${phase.description}. Requirements: ${phase.requirements.join(". ")}. Checklist: ${phase.checklist.join(". ")}.`

  return (
    <Card className={cn(
      "transition-all",
      !isUnlocked && "opacity-50",
    )}>
      <CardHeader
        className={cn("cursor-pointer pb-2", !isUnlocked && "cursor-not-allowed")}
        onClick={() => isUnlocked && setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-1">
            {isUnlocked ? (
              <CheckCircle2 className={cn("h-4 w-4 shrink-0", pathwayColor)} />
            ) : (
              <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            <div>
              <CardTitle className="text-sm">{phase.title}</CardTitle>
              <CardDescription className="text-xs">{phase.description}</CardDescription>
            </div>
          </div>
          {isUnlocked && (
            expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </div>
      </CardHeader>
      {expanded && isUnlocked && (
        <CardContent className="flex flex-col gap-4 pt-0">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => { e.stopPropagation(); isSpeaking ? stop() : speak(fullText) }}
              className="gap-1.5 text-xs"
              aria-label={isSpeaking ? "Stop reading" : "Listen to phase details"}
            >
              {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {isSpeaking ? "Stop" : "Listen to Phase"}
            </Button>
          </div>

          <div>
            <h4 className="text-xs font-medium text-foreground mb-2">Requirements</h4>
            <ul className="flex flex-col gap-1.5">
              {phase.requirements.map((req) => (
                <li key={req} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                  <ArrowRight className="h-3 w-3 shrink-0 text-primary mt-0.5" />
                  {req}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-medium text-foreground mb-2">Checklist</h4>
            <ul className="flex flex-col gap-1.5">
              {phase.checklist.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                  <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-border" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export function PathwaysTab() {
  const [selectedPathwayId, setSelectedPathwayId] = useState<string | null>(null)
  const { adaptiveMode, stressLevel, recordClick, pathwayProgress, advancePathwayPhase } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  const selectedPathway = pathways.find(p => p.id === selectedPathwayId)

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">Career Pathways</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Structured pathways to help you navigate education, discover strengths, and find funding. Complete phases to unlock the next step.
        </p>
      </div>

      <div className={cn("grid gap-4", !isStressed && "md:grid-cols-3")}>
        {pathways.map((pathway) => {
          const Icon = pathway.icon
          const currentPhase = pathwayProgress[pathway.id] || 0
          const progress = Math.round((currentPhase / pathway.phases.length) * 100)
          const isActive = selectedPathwayId === pathway.id

          return (
            <Card
              key={pathway.id}
              className={cn(
                "cursor-pointer transition-all hover:shadow-md",
                isActive && "border-primary/40 ring-1 ring-primary/20"
              )}
              onClick={() => {
                recordClick()
                setSelectedPathwayId(isActive ? null : pathway.id)
              }}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", pathway.colorBg)}>
                    <Icon className={cn("h-5 w-5", pathway.color)} />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-sm">{pathway.title}</CardTitle>
                    <CardDescription className="text-xs">{pathway.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Progress value={progress} className="h-1.5 flex-1" />
                  <span className="text-xs text-muted-foreground">{currentPhase}/{pathway.phases.length}</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {selectedPathway && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">{selectedPathway.title} - Phases</h3>
            {(pathwayProgress[selectedPathway.id] || 0) < selectedPathway.phases.length && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  recordClick()
                  advancePathwayPhase(selectedPathway.id)
                }}
              >
                Complete Current Phase
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {selectedPathway.phases.map((phase, index) => {
              const currentPhase = pathwayProgress[selectedPathway.id] || 0
              const isUnlocked = index <= currentPhase

              return (
                <PhaseDetail
                  key={phase.id}
                  phase={phase}
                  isUnlocked={isUnlocked}
                  pathwayColor={selectedPathway.color}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
