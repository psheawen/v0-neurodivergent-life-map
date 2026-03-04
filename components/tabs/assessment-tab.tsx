"use client"

import { useState } from "react"
import { ChevronRight, ChevronLeft, CheckCircle2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

const questions = [
  {
    id: 1,
    question: "How do you typically start your day?",
    options: [
      { value: "a", label: "I need a strict routine to feel grounded" },
      { value: "b", label: "I go with the flow depending on my energy" },
      { value: "c", label: "I often struggle to get started" },
      { value: "d", label: "I jump into whatever excites me first" },
    ],
    category: "routine",
  },
  {
    id: 2,
    question: "When working on a task, which describes you best?",
    options: [
      { value: "a", label: "I hyperfocus and lose track of time" },
      { value: "b", label: "I work in short bursts with frequent breaks" },
      { value: "c", label: "I need external deadlines to stay motivated" },
      { value: "d", label: "I multitask and switch between things often" },
    ],
    category: "focus",
  },
  {
    id: 3,
    question: "How do you handle overwhelming situations?",
    options: [
      { value: "a", label: "I shut down and need time alone" },
      { value: "b", label: "I push through but feel drained after" },
      { value: "c", label: "I seek sensory comfort (music, movement)" },
      { value: "d", label: "I talk it through with someone I trust" },
    ],
    category: "stress",
  },
  {
    id: 4,
    question: "What environment helps you focus best?",
    options: [
      { value: "a", label: "Complete silence with minimal visual clutter" },
      { value: "b", label: "Background noise like a coffee shop" },
      { value: "c", label: "Music or specific audio" },
      { value: "d", label: "Nature or outdoor spaces" },
    ],
    category: "environment",
  },
  {
    id: 5,
    question: "How do you prefer to learn new information?",
    options: [
      { value: "a", label: "Visual diagrams and charts" },
      { value: "b", label: "Hands-on practice and experimentation" },
      { value: "c", label: "Reading and written instructions" },
      { value: "d", label: "Watching videos or listening to explanations" },
    ],
    category: "learning",
  },
  {
    id: 6,
    question: "What is your relationship with time management?",
    options: [
      { value: "a", label: "Time feels like it moves unpredictably" },
      { value: "b", label: "I use timers and alarms extensively" },
      { value: "c", label: "I work best under time pressure" },
      { value: "d", label: "I prefer flexible, unstructured time" },
    ],
    category: "time",
  },
]

interface Result {
  strengths: string[]
  suggestions: string[]
  profile: string
}

function computeResult(answers: Record<number, string>): Result {
  const profiles: Record<string, Result> = {
    creative: {
      profile: "Creative Explorer",
      strengths: ["Innovative thinking", "Hyperfocus capability", "Adaptability", "Passion-driven motivation"],
      suggestions: [
        "Use body-doubling or accountability partners",
        "Break large goals into micro-tasks",
        "Schedule creative time during peak energy hours",
        "Use visual tools like mind maps for planning",
      ],
    },
    structured: {
      profile: "Structured Navigator",
      strengths: ["Systematic approach", "Detail orientation", "Routine-driven consistency", "Analytical mindset"],
      suggestions: [
        "Build flexible routines with buffer time",
        "Use visual schedules and checklists",
        "Allow for sensory breaks between focused tasks",
        "Practice self-compassion when routines shift",
      ],
    },
    adaptive: {
      profile: "Adaptive Trailblazer",
      strengths: ["Quick adaptability", "Multitasking in bursts", "Resilience under pressure", "Creative problem-solving"],
      suggestions: [
        "Use the Pomodoro technique with varied intervals",
        "Keep a flexible daily intention list",
        "Build wind-down rituals for transitions",
        "Leverage energy peaks for hardest tasks",
      ],
    },
  }

  const aCount = Object.values(answers).filter(v => v === "a" || v === "c").length
  if (aCount >= 4) return profiles.structured
  const dCount = Object.values(answers).filter(v => v === "d" || v === "b").length
  if (dCount >= 4) return profiles.creative
  return profiles.adaptive
}

export function AssessmentTab() {
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [showResults, setShowResults] = useState(false)
  const { recordClick, adaptiveMode, stressLevel } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  const progress = ((Object.keys(answers).length) / questions.length) * 100
  const q = questions[currentQ]
  const result = showResults ? computeResult(answers) : null

  if (showResults && result) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <CheckCircle2 className="h-12 w-12 text-success" />
          <h2 className="text-2xl font-bold text-foreground">Your Cognitive Profile</h2>
          <Badge className="bg-primary text-primary-foreground text-sm px-4 py-1">{result.profile}</Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {result.strengths.map((s) => (
                <li key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-success" />
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personalized Suggestions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {result.suggestions.map((s) => (
                <li key={s} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                  <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Button variant="outline" onClick={() => { setShowResults(false); setAnswers({}); setCurrentQ(0) }}>
          Retake Assessment
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className={cn("text-xl font-semibold text-foreground", isStressed && "text-lg")}>
            Neurodivergent Self-Assessment
          </h2>
          <span className="text-sm text-muted-foreground">
            {currentQ + 1} / {questions.length}
          </span>
        </div>
        <Progress value={progress} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base leading-relaxed">{q.question}</CardTitle>
          <Badge variant="outline" className="w-fit text-xs">{q.category}</Badge>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={answers[q.id] || ""}
            onValueChange={(v) => {
              recordClick()
              setAnswers(prev => ({ ...prev, [q.id]: v }))
            }}
            className="flex flex-col gap-3"
          >
            {q.options.map((opt) => (
              <div key={opt.value} className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50">
                <RadioGroupItem value={opt.value} id={`q${q.id}-${opt.value}`} />
                <Label htmlFor={`q${q.id}-${opt.value}`} className="cursor-pointer text-sm leading-relaxed">
                  {opt.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          disabled={currentQ === 0}
          onClick={() => { recordClick(); setCurrentQ(c => c - 1) }}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        {currentQ < questions.length - 1 ? (
          <Button
            disabled={!answers[q.id]}
            onClick={() => { recordClick(); setCurrentQ(c => c + 1) }}
            className="gap-2"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            disabled={Object.keys(answers).length < questions.length}
            onClick={() => { recordClick(); setShowResults(true) }}
          >
            See Results
          </Button>
        )}
      </div>
    </div>
  )
}
