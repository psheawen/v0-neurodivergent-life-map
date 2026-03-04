"use client"

import { useState } from "react"
import { GraduationCap, Sparkles, Award, Lock, CheckCircle2, Circle, ChevronDown, ChevronUp, ArrowLeft } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { VoiceControls } from "@/components/voice-controls"
import { useAppProgress } from "@/lib/app-progress"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

// --- Data ---

interface PhaseItem {
  label: string
  checked: boolean
}

interface Phase {
  title: string
  description: string
  requirements: string[]
  checklist: PhaseItem[]
}

interface PathwayCategory {
  id: string
  title: string
  description: string
  icon: typeof GraduationCap
  phases: Phase[]
}

const pathwayCategories: PathwayCategory[] = [
  {
    id: "education",
    title: "Education Pathway",
    description: "Navigate your learning journey with confidence, from understanding your style to choosing the right program.",
    icon: GraduationCap,
    phases: [
      {
        title: "Understanding Your Learning Style",
        description: "Discover how you learn best and what environments support your focus.",
        requirements: [
          "Reflect on past learning experiences",
          "Identify preferred study environments",
          "Understand your sensory needs while learning",
        ],
        checklist: [
          { label: "Complete a learning style self-reflection", checked: false },
          { label: "List your top 3 focus environments", checked: false },
          { label: "Identify your peak learning hours", checked: false },
          { label: "Try one new study technique this week", checked: false },
        ],
      },
      {
        title: "Choosing the Right Program",
        description: "Research and compare educational programs that align with your strengths and goals.",
        requirements: [
          "Research programs that match your interests",
          "Check accessibility and accommodation policies",
          "Speak with current students or alumni",
        ],
        checklist: [
          { label: "Shortlist 3 programs of interest", checked: false },
          { label: "Review accommodation support for each", checked: false },
          { label: "Attend an open day or info session", checked: false },
          { label: "Compare entry requirements", checked: false },
        ],
      },
      {
        title: "Applying for Entry",
        description: "Prepare and submit your applications with support strategies.",
        requirements: [
          "Gather necessary documents",
          "Write personal statements",
          "Request references and recommendations",
        ],
        checklist: [
          { label: "Collect academic transcripts", checked: false },
          { label: "Draft personal statement", checked: false },
          { label: "Request references from mentors", checked: false },
          { label: "Submit applications before deadlines", checked: false },
        ],
      },
      {
        title: "Starting Your Studies",
        description: "Set yourself up for success in your new learning environment.",
        requirements: [
          "Register with disability/accessibility services",
          "Set up your study space and routines",
          "Connect with peer support networks",
        ],
        checklist: [
          { label: "Register with accessibility services", checked: false },
          { label: "Set up a consistent study routine", checked: false },
          { label: "Join a study group or support network", checked: false },
          { label: "Meet with an academic advisor", checked: false },
        ],
      },
    ],
  },
  {
    id: "strengths",
    title: "Strength Discovery",
    description: "Identify, build on, and apply your unique strengths in real-world contexts.",
    icon: Sparkles,
    phases: [
      {
        title: "Identifying Core Strengths",
        description: "Uncover the natural abilities and talents that define your potential.",
        requirements: [
          "Self-assessment completion recommended",
          "Willingness to explore and reflect",
          "Openness to feedback from trusted people",
        ],
        checklist: [
          { label: "Review your assessment results for strengths", checked: false },
          { label: "Ask 3 people what they see as your strengths", checked: false },
          { label: "Write down 5 activities that energize you", checked: false },
          { label: "Identify patterns across your strengths", checked: false },
        ],
      },
      {
        title: "Building on Strengths",
        description: "Develop your strengths through practice, learning, and intentional growth.",
        requirements: [
          "Clear understanding of your core strengths",
          "Access to learning resources",
          "Commitment to regular practice",
        ],
        checklist: [
          { label: "Choose one strength to deepen this month", checked: false },
          { label: "Find a course or resource to develop it", checked: false },
          { label: "Practice the strength in a new context", checked: false },
          { label: "Track your progress in a journal", checked: false },
        ],
      },
      {
        title: "Applying Strengths in Real Life",
        description: "Put your strengths to work in practical, meaningful ways.",
        requirements: [
          "Developed at least one core strength",
          "Identified contexts to apply it",
          "Support network or accountability partner",
        ],
        checklist: [
          { label: "Volunteer or take on a project using your strength", checked: false },
          { label: "Request feedback on your contribution", checked: false },
          { label: "Reflect on what worked and what to adjust", checked: false },
          { label: "Set a goal for your next strength application", checked: false },
        ],
      },
      {
        title: "Mentorship and Growth",
        description: "Connect with mentors and give back by supporting others on their journey.",
        requirements: [
          "Practical experience using your strengths",
          "Readiness to connect with mentors",
          "Desire to help others discover their strengths",
        ],
        checklist: [
          { label: "Reach out to a potential mentor", checked: false },
          { label: "Schedule regular mentor check-ins", checked: false },
          { label: "Offer to mentor someone newer in their journey", checked: false },
          { label: "Reflect on your growth journey so far", checked: false },
        ],
      },
    ],
  },
  {
    id: "scholarship",
    title: "Scholarship Journey",
    description: "Find, apply for, and secure funding opportunities to support your educational goals.",
    icon: Award,
    phases: [
      {
        title: "Finding Scholarships",
        description: "Research scholarships and grants available for neurodivergent learners.",
        requirements: [
          "Know your field of study or interest",
          "Access to scholarship databases",
          "Understanding of eligibility criteria",
        ],
        checklist: [
          { label: "Search 3 scholarship databases", checked: false },
          { label: "List scholarships you are eligible for", checked: false },
          { label: "Note application deadlines", checked: false },
          { label: "Check for neurodivergent-specific scholarships", checked: false },
        ],
      },
      {
        title: "Preparing Applications",
        description: "Craft compelling applications that highlight your unique story and strengths.",
        requirements: [
          "Scholarship shortlist with deadlines",
          "Supporting documents ready",
          "Draft essays or personal statements",
        ],
        checklist: [
          { label: "Write a draft scholarship essay", checked: false },
          { label: "Get feedback from a trusted mentor", checked: false },
          { label: "Prepare supporting documentation", checked: false },
          { label: "Review and polish your final application", checked: false },
        ],
      },
      {
        title: "Submitting and Tracking",
        description: "Submit your applications and track progress across all opportunities.",
        requirements: [
          "Finalized application materials",
          "Tracking system for submissions",
          "Backup plan for additional opportunities",
        ],
        checklist: [
          { label: "Submit all applications before deadlines", checked: false },
          { label: "Create a tracking spreadsheet", checked: false },
          { label: "Follow up on pending applications", checked: false },
          { label: "Apply for backup scholarships", checked: false },
        ],
      },
      {
        title: "Award and Next Steps",
        description: "Accept your award and plan your next steps with confidence.",
        requirements: [
          "Scholarship offer received",
          "Understanding of award terms",
          "Plan for fund usage",
        ],
        checklist: [
          { label: "Review award terms and conditions", checked: false },
          { label: "Accept the scholarship formally", checked: false },
          { label: "Plan how to use the funds effectively", checked: false },
          { label: "Thank your supporters and recommenders", checked: false },
        ],
      },
    ],
  },
]

// --- Phase Detail View ---

function PhaseDetailView({
  pathway,
  phaseIndex,
  phase,
  isUnlocked,
  onComplete,
  onBack,
}: {
  pathway: PathwayCategory
  phaseIndex: number
  phase: Phase
  isUnlocked: boolean
  onComplete: () => void
  onBack: () => void
}) {
  const [checklist, setChecklist] = useState(phase.checklist)
  const allChecked = checklist.every(item => item.checked)

  const toggleItem = (idx: number) => {
    setChecklist(prev =>
      prev.map((item, i) => (i === idx ? { ...item, checked: !item.checked } : item))
    )
  }

  const readableText = `${phase.title}. ${phase.description}. Requirements: ${phase.requirements.join(". ")}. Checklist: ${phase.checklist.map(c => c.label).join(". ")}.`

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5">
          <ArrowLeft className="h-4 w-4" />
          Back to {pathway.title}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">Phase {phaseIndex + 1}</Badge>
          {!isUnlocked && <Badge variant="secondary" className="text-xs gap-1"><Lock className="h-3 w-3" /> Locked</Badge>}
        </div>
        <h3 className="text-lg font-semibold text-foreground">{phase.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{phase.description}</p>
      </div>

      <VoiceControls
        textToRead={readableText}
        showTTS
        ttsLabel="Listen to Phase"
      />

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Requirements</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-2">
            {phase.requirements.map(req => (
              <li key={req} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {req}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Checklist</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {checklist.map((item, idx) => (
            <button
              key={idx}
              onClick={() => isUnlocked && toggleItem(idx)}
              disabled={!isUnlocked}
              className={cn(
                "flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-left transition-colors",
                isUnlocked && "hover:bg-muted/50 cursor-pointer",
                !isUnlocked && "opacity-50 cursor-not-allowed"
              )}
            >
              {item.checked ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}
              <span className={cn("text-sm", item.checked && "text-muted-foreground line-through")}>
                {item.label}
              </span>
            </button>
          ))}
        </CardContent>
      </Card>

      {isUnlocked && (
        <Button
          onClick={onComplete}
          disabled={!allChecked}
          className="w-fit"
        >
          {allChecked ? "Mark Phase Complete" : "Complete all checklist items first"}
        </Button>
      )}
    </div>
  )
}

// --- Pathway Category View ---

function PathwayCategoryView({
  pathway,
  onBack,
}: {
  pathway: PathwayCategory
  onBack: () => void
}) {
  const { pathwayProgress, completePhase } = useAppProgress()
  const { recordClick } = useBiosensor()
  const [selectedPhase, setSelectedPhase] = useState<number | null>(null)

  const completedPhaseIndex = pathwayProgress[pathway.id] ?? -1
  const totalPhases = pathway.phases.length
  const progress = Math.round(((completedPhaseIndex + 1) / totalPhases) * 100)

  if (selectedPhase !== null) {
    const phase = pathway.phases[selectedPhase]
    const isUnlocked = selectedPhase <= completedPhaseIndex + 1

    return (
      <PhaseDetailView
        pathway={pathway}
        phaseIndex={selectedPhase}
        phase={phase}
        isUnlocked={isUnlocked}
        onComplete={() => {
          recordClick()
          completePhase(pathway.id, selectedPhase)
          setSelectedPhase(null)
        }}
        onBack={() => setSelectedPhase(null)}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5">
          <ArrowLeft className="h-4 w-4" />
          All Pathways
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-semibold text-foreground">{pathway.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{pathway.description}</p>
        <div className="flex items-center gap-2 mt-1">
          <Progress value={progress} className="flex-1 h-2" />
          <span className="text-xs text-muted-foreground">{Math.min(completedPhaseIndex + 1, totalPhases)}/{totalPhases}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {pathway.phases.map((phase, index) => {
          const isCompleted = index <= completedPhaseIndex
          const isUnlocked = index <= completedPhaseIndex + 1
          const isCurrent = index === completedPhaseIndex + 1

          return (
            <div key={index} className="flex gap-4">
              {/* Stepper */}
              <div className="flex flex-col items-center">
                <div className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors",
                  isCompleted && "bg-success text-success-foreground",
                  isCurrent && "bg-primary text-primary-foreground",
                  !isUnlocked && "bg-muted text-muted-foreground",
                )}>
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : !isUnlocked ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : (
                    <span className="text-xs font-medium">{index + 1}</span>
                  )}
                </div>
                {index < pathway.phases.length - 1 && (
                  <div className={cn(
                    "w-0.5 flex-1 min-h-3",
                    isCompleted ? "bg-success/40" : "bg-border"
                  )} />
                )}
              </div>

              {/* Phase Card */}
              <Card
                className={cn(
                  "flex-1 mb-1 transition-all",
                  isCurrent && "border-primary/30 shadow-sm",
                  !isUnlocked && "opacity-60",
                  isUnlocked && "cursor-pointer hover:shadow-md",
                )}
                onClick={() => {
                  if (isUnlocked) {
                    recordClick()
                    setSelectedPhase(index)
                  }
                }}
              >
                <CardHeader className="py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <CardTitle className="text-sm">{phase.title}</CardTitle>
                      <p className="text-xs text-muted-foreground">{phase.description}</p>
                    </div>
                    {isCompleted && (
                      <Badge className="bg-success/10 text-success border-success/20 text-xs shrink-0">
                        Done
                      </Badge>
                    )}
                    {!isUnlocked && (
                      <Badge variant="secondary" className="text-xs shrink-0 gap-1">
                        <Lock className="h-3 w-3" />
                        Locked
                      </Badge>
                    )}
                  </div>
                </CardHeader>
              </Card>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// --- Main export ---

export function PathwaysTab() {
  const [selectedPathway, setSelectedPathway] = useState<string | null>(null)
  const { pathwayProgress } = useAppProgress()
  const { adaptiveMode, stressLevel, recordClick } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  const selected = pathwayCategories.find(p => p.id === selectedPathway)

  if (selected) {
    return <PathwayCategoryView pathway={selected} onBack={() => setSelectedPathway(null)} />
  }

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">Pathways</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Structured journeys to help you navigate education, strengths, and funding. Complete phases step by step to unlock the next stage.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {pathwayCategories.map(pathway => {
          const Icon = pathway.icon
          const completed = (pathwayProgress[pathway.id] ?? -1) + 1
          const total = pathway.phases.length
          const pct = Math.round((completed / total) * 100)

          return (
            <Card
              key={pathway.id}
              className="cursor-pointer border-border/60 transition-all hover:shadow-md"
              onClick={() => {
                recordClick()
                setSelectedPathway(pathway.id)
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-sm">{pathway.title}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{total} phases</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground leading-relaxed">{pathway.description}</p>
                <div className="flex items-center gap-2">
                  <Progress value={pct} className="flex-1 h-1.5" />
                  <span className="text-xs text-muted-foreground">{completed}/{total}</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
