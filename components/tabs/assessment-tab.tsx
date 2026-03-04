"use client"

import { useState, useCallback } from "react"
import { ChevronRight, ChevronLeft, CheckCircle2, Brain, Zap, ArrowLeft, AlertTriangle, Sparkles, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { VoiceControls, fuzzyMatchOption } from "@/components/voice-controls"
import { useAppProgress, type AssessmentResult } from "@/lib/app-progress"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

// --- Question data ---

interface Question {
  id: number
  question: string
  category: string
  options: { value: string; label: string; score: number }[]
}

const autismQuestions: Question[] = [
  {
    id: 1, category: "Social",
    question: "I find it easy to work out what someone is thinking or feeling just by looking at their face.",
    options: [
      { value: "da", label: "Definitely Agree", score: 0 },
      { value: "sa", label: "Slightly Agree", score: 0 },
      { value: "sd", label: "Slightly Disagree", score: 1 },
      { value: "dd", label: "Definitely Disagree", score: 1 },
    ],
  },
  {
    id: 2, category: "Attention Switching",
    question: "I find it difficult to do more than one thing at once.",
    options: [
      { value: "da", label: "Definitely Agree", score: 1 },
      { value: "sa", label: "Slightly Agree", score: 1 },
      { value: "sd", label: "Slightly Disagree", score: 0 },
      { value: "dd", label: "Definitely Disagree", score: 0 },
    ],
  },
  {
    id: 3, category: "Attention to Detail",
    question: "I tend to notice details that others do not.",
    options: [
      { value: "da", label: "Definitely Agree", score: 1 },
      { value: "sa", label: "Slightly Agree", score: 1 },
      { value: "sd", label: "Slightly Disagree", score: 0 },
      { value: "dd", label: "Definitely Disagree", score: 0 },
    ],
  },
  {
    id: 4, category: "Communication",
    question: "I find social situations easy to navigate.",
    options: [
      { value: "da", label: "Definitely Agree", score: 0 },
      { value: "sa", label: "Slightly Agree", score: 0 },
      { value: "sd", label: "Slightly Disagree", score: 1 },
      { value: "dd", label: "Definitely Disagree", score: 1 },
    ],
  },
  {
    id: 5, category: "Imagination",
    question: "I prefer to do things the same way over and over again.",
    options: [
      { value: "da", label: "Definitely Agree", score: 1 },
      { value: "sa", label: "Slightly Agree", score: 1 },
      { value: "sd", label: "Slightly Disagree", score: 0 },
      { value: "dd", label: "Definitely Disagree", score: 0 },
    ],
  },
  {
    id: 6, category: "Social",
    question: "I find it hard to make new friends.",
    options: [
      { value: "da", label: "Definitely Agree", score: 1 },
      { value: "sa", label: "Slightly Agree", score: 1 },
      { value: "sd", label: "Slightly Disagree", score: 0 },
      { value: "dd", label: "Definitely Disagree", score: 0 },
    ],
  },
  {
    id: 7, category: "Attention to Detail",
    question: "I notice patterns in things all the time.",
    options: [
      { value: "da", label: "Definitely Agree", score: 1 },
      { value: "sa", label: "Slightly Agree", score: 1 },
      { value: "sd", label: "Slightly Disagree", score: 0 },
      { value: "dd", label: "Definitely Disagree", score: 0 },
    ],
  },
  {
    id: 8, category: "Communication",
    question: "Other people frequently tell me that what I have said is impolite, even though I think it is polite.",
    options: [
      { value: "da", label: "Definitely Agree", score: 1 },
      { value: "sa", label: "Slightly Agree", score: 1 },
      { value: "sd", label: "Slightly Disagree", score: 0 },
      { value: "dd", label: "Definitely Disagree", score: 0 },
    ],
  },
  {
    id: 9, category: "Imagination",
    question: "When I am reading a story, I find it difficult to work out the characters' intentions.",
    options: [
      { value: "da", label: "Definitely Agree", score: 1 },
      { value: "sa", label: "Slightly Agree", score: 1 },
      { value: "sd", label: "Slightly Disagree", score: 0 },
      { value: "dd", label: "Definitely Disagree", score: 0 },
    ],
  },
  {
    id: 10, category: "Attention Switching",
    question: "I frequently get so strongly absorbed in one thing that I lose sight of other things.",
    options: [
      { value: "da", label: "Definitely Agree", score: 1 },
      { value: "sa", label: "Slightly Agree", score: 1 },
      { value: "sd", label: "Slightly Disagree", score: 0 },
      { value: "dd", label: "Definitely Disagree", score: 0 },
    ],
  },
]

const adhdQuestions: Question[] = [
  {
    id: 1, category: "Inattention",
    question: "How often do you have difficulty concentrating on what people say to you, even when they are speaking to you directly?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
  {
    id: 2, category: "Inattention",
    question: "How often do you leave your seat in meetings or other situations in which you are expected to remain seated?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
  {
    id: 3, category: "Hyperactivity",
    question: "How often do you have difficulty unwinding and relaxing when you have time to yourself?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
  {
    id: 4, category: "Impulsivity",
    question: "When you are in a conversation, how often do you find yourself finishing the sentences of the people you are talking to, before they can finish them themselves?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
  {
    id: 5, category: "Inattention",
    question: "How often do you put things off until the last minute?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
  {
    id: 6, category: "Hyperactivity",
    question: "How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
  {
    id: 7, category: "Impulsivity",
    question: "How often do you feel overly active and compelled to do things, like you were driven by a motor?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
  {
    id: 8, category: "Inattention",
    question: "How often do you have trouble wrapping up the final details of a project, once the challenging parts have been done?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
  {
    id: 9, category: "Inattention",
    question: "How often do you have difficulty keeping your attention when you are doing boring or repetitive work?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
  {
    id: 10, category: "Inattention",
    question: "How often do you misplace or have difficulty finding things at home or at work?",
    options: [
      { value: "never", label: "Never", score: 0 },
      { value: "rarely", label: "Rarely", score: 1 },
      { value: "sometimes", label: "Sometimes", score: 2 },
      { value: "often", label: "Often", score: 3 },
    ],
  },
]

// --- Result computation ---

function computeAutismResult(answers: Record<number, string>): AssessmentResult {
  let score = 0
  for (const q of autismQuestions) {
    const ans = answers[q.id]
    if (ans) {
      const opt = q.options.find(o => o.value === ans)
      if (opt) score += opt.score
    }
  }

  if (score <= 3) {
    return {
      category: "few", label: "Few Autistic Traits Indicated", score, totalQuestions: 10,
      strengths: ["Strong social intuition", "Flexible thinking style", "Ease in group settings", "Natural conversational flow"],
      areasToGrow: ["Understanding neurodivergent perspectives", "Building structured routines when needed"],
      suggestedActions: [
        "Learn about neurodiversity to support others around you",
        "Explore whether structured planning tools could benefit your workflow",
        "Consider mentoring neurodivergent peers in social contexts",
      ],
    }
  }
  if (score <= 6) {
    return {
      category: "some", label: "Some Autistic Traits Indicated", score, totalQuestions: 10,
      strengths: ["Strong pattern recognition", "Detail-oriented focus", "Deep interest expertise", "Honest and direct communication"],
      areasToGrow: ["Navigating ambiguous social cues", "Managing sensory overload", "Flexible task switching"],
      suggestedActions: [
        "Build a sensory toolkit (noise-cancelling headphones, fidget tools)",
        "Practice social scripts for common situations",
        "Use visual schedules to manage transitions between tasks",
        "Find community groups with shared interests",
      ],
    }
  }
  return {
    category: "many", label: "Many Autistic Traits Indicated", score, totalQuestions: 10,
    strengths: ["Exceptional attention to detail", "Deep systematic thinking", "Intense passion for interests", "Pattern recognition excellence", "Loyalty and consistency"],
    areasToGrow: ["Social communication flexibility", "Sensory environment management", "Handling unexpected changes"],
    suggestedActions: [
      "Consider professional evaluation for personalized support",
      "Build a structured daily routine with visual aids",
      "Create a calm sensory space at home and work",
      "Explore assistive communication tools",
      "Connect with autistic-led community organizations",
    ],
  }
}

function computeAdhdResult(answers: Record<number, string>): AssessmentResult {
  let score = 0
  for (const q of adhdQuestions) {
    const ans = answers[q.id]
    if (ans) {
      const opt = q.options.find(o => o.value === ans)
      if (opt) score += opt.score
    }
  }

  if (score <= 9) {
    return {
      category: "few", label: "Few ADHD Traits Indicated", score, totalQuestions: 10,
      strengths: ["Sustained attention capability", "Organizational skills", "Time management awareness", "Methodical approach to tasks"],
      areasToGrow: ["Embracing spontaneity", "Exploring creative problem-solving approaches"],
      suggestedActions: [
        "Continue leveraging your organizational strengths",
        "Try new creative brainstorming techniques",
        "Support ADHD peers with practical strategies you have found helpful",
      ],
    }
  }
  if (score <= 19) {
    return {
      category: "some", label: "Some ADHD Traits Indicated", score, totalQuestions: 10,
      strengths: ["Creative thinking bursts", "Ability to hyperfocus on engaging tasks", "Energetic and enthusiastic", "Quick thinking in dynamic situations"],
      areasToGrow: ["Consistent task follow-through", "Time estimation accuracy", "Managing restlessness"],
      suggestedActions: [
        "Try the Pomodoro technique with flexible intervals",
        "Use body-doubling or accountability partners",
        "Keep a capture system for fleeting ideas (notebook or voice memo)",
        "Schedule hardest tasks during peak energy hours",
      ],
    }
  }
  return {
    category: "many", label: "Many ADHD Traits Indicated", score, totalQuestions: 10,
    strengths: ["Exceptional creativity and divergent thinking", "High energy and enthusiasm", "Rapid idea generation", "Thriving under pressure", "Ability to see connections others miss"],
    areasToGrow: ["Sustained attention on routine tasks", "Impulse management", "Organizational systems", "Time blindness"],
    suggestedActions: [
      "Consider professional evaluation for tailored support strategies",
      "Build external scaffolding: timers, lists, alarms, and visual reminders",
      "Break every task into micro-steps (under 15 minutes each)",
      "Create a distraction-free workspace with sensory considerations",
      "Explore whether medication discussions with a professional could help",
    ],
  }
}

// --- Sub-components ---

function Disclaimer() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-4">
      <AlertTriangle className="h-5 w-5 shrink-0 text-muted-foreground mt-0.5" />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-foreground">Not a Diagnostic Tool</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          This self-assessment is for educational and self-reflection purposes only. It is not a clinical diagnosis. Please consult a qualified healthcare professional for formal evaluation.
        </p>
      </div>
    </div>
  )
}

function AssessmentSelector({
  onSelect,
  autismDone,
  adhdDone,
}: {
  onSelect: (type: "autism" | "adhd") => void
  autismDone: boolean
  adhdDone: boolean
}) {
  const { autismResult, adhdResult } = useAppProgress()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">Self-Assessment</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Choose an assessment to explore your cognitive profile. Complete at least one to unlock your personalized Life Map.
        </p>
      </div>

      <Disclaimer />

      <div className="grid gap-4 md:grid-cols-2">
        <Card
          className={cn(
            "cursor-pointer border-border/60 transition-all hover:shadow-md",
            autismDone && "border-success/40 bg-success/5"
          )}
          onClick={() => onSelect("autism")}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Brain className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">Autism Self-Assessment</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">10 questions, structured AQ-style</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Explore traits related to social communication, attention to detail, and thinking patterns.
            </p>
            {autismDone && autismResult && (
              <Badge className="mt-3 bg-success/10 text-success border-success/20">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Completed: {autismResult.label}
              </Badge>
            )}
          </CardContent>
        </Card>

        <Card
          className={cn(
            "cursor-pointer border-border/60 transition-all hover:shadow-md",
            adhdDone && "border-success/40 bg-success/5"
          )}
          onClick={() => onSelect("adhd")}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10">
                <Zap className="h-5 w-5 text-accent" />
              </div>
              <div>
                <CardTitle className="text-base">ADHD Self-Assessment</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">10 questions, ASRS-style</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Explore traits related to attention, hyperactivity, impulsivity, and focus patterns.
            </p>
            {adhdDone && adhdResult && (
              <Badge className="mt-3 bg-success/10 text-success border-success/20">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Completed: {adhdResult.label}
              </Badge>
            )}
          </CardContent>
        </Card>
      </div>

      {(autismDone || adhdDone) && <CombinedSummary />}
    </div>
  )
}

function CombinedSummary() {
  const { autismResult, adhdResult } = useAppProgress()
  const allStrengths = [
    ...(autismResult?.strengths ?? []),
    ...(adhdResult?.strengths ?? []),
  ]
  const uniqueStrengths = [...new Set(allStrengths)]
  const allActions = [
    ...(autismResult?.suggestedActions ?? []),
    ...(adhdResult?.suggestedActions ?? []),
  ]

  return (
    <Card className="border-primary/20 bg-calm/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          Your Combined Profile Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div>
          <p className="text-sm font-medium text-foreground mb-2">Identified Strengths</p>
          <div className="flex flex-wrap gap-1.5">
            {uniqueStrengths.slice(0, 8).map(s => (
              <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-foreground mb-2">Top Suggested Actions</p>
          <ul className="flex flex-col gap-2">
            {allActions.slice(0, 5).map(a => (
              <li key={a} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                <TrendingUp className="h-3.5 w-3.5 shrink-0 text-primary mt-0.5" />
                {a}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

function QuestionView({
  type,
  questions,
  onComplete,
  onBack,
}: {
  type: "autism" | "adhd"
  questions: Question[]
  onComplete: (result: AssessmentResult) => void
  onBack: () => void
}) {
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [showResults, setShowResults] = useState(false)
  const { recordClick } = useBiosensor()

  const progress = ((Object.keys(answers).length) / questions.length) * 100
  const q = questions[currentQ]
  const result = showResults
    ? (type === "autism" ? computeAutismResult(answers) : computeAdhdResult(answers))
    : null

  const handleVoiceAnswer = useCallback((transcript: string) => {
    const match = fuzzyMatchOption(transcript, q.options)
    if (match) {
      setAnswers(prev => ({ ...prev, [q.id]: match }))
    }
  }, [q])

  if (showResults && result) {
    return (
      <div className="flex flex-col gap-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="w-fit gap-1.5">
          <ArrowLeft className="h-4 w-4" />
          Back to Assessments
        </Button>

        <div className="flex flex-col items-center gap-3 text-center">
          <CheckCircle2 className="h-12 w-12 text-success" />
          <h2 className="text-2xl font-bold text-foreground">{result.label}</h2>
          <p className="text-sm text-muted-foreground">
            Score: {result.score} / {type === "autism" ? "10" : "30"}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-success" />
              Your Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {result.strengths.map(s => (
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
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              Areas to Develop
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {result.areasToGrow.map(s => (
                <li key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Suggested Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {result.suggestedActions.map(s => (
                <li key={s} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                  <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Disclaimer />

        <div className="flex items-center gap-3">
          <Button
            onClick={() => {
              onComplete(result)
              onBack()
            }}
          >
            Save and Return
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setShowResults(false)
              setAnswers({})
              setCurrentQ(0)
            }}
          >
            Retake Assessment
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <h2 className="text-lg font-semibold text-foreground">
          {type === "autism" ? "Autism" : "ADHD"} Self-Assessment
        </h2>
      </div>

      <Disclaimer />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Question {currentQ + 1} of {questions.length}
          </span>
          <Badge variant="outline" className="text-xs capitalize">{q.category}</Badge>
        </div>
        <Progress value={progress} />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base leading-relaxed">{q.question}</CardTitle>
          <VoiceControls
            textToRead={q.question}
            onVoiceResult={handleVoiceAnswer}
            showTTS
            showSTT
            ttsLabel="Listen to Question"
            sttLabel="Answer with Voice"
            className="mt-2"
          />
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
            {q.options.map(opt => (
              <div
                key={opt.value}
                className={cn(
                  "flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50",
                  answers[q.id] === opt.value && "border-primary/40 bg-primary/5"
                )}
              >
                <RadioGroupItem value={opt.value} id={`q${q.id}-${opt.value}`} />
                <Label htmlFor={`q${q.id}-${opt.value}`} className="cursor-pointer text-sm leading-relaxed flex-1">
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

// --- Main component ---

export function AssessmentTab() {
  const [activeAssessment, setActiveAssessment] = useState<"autism" | "adhd" | null>(null)
  const { autismResult, adhdResult, completeAutismAssessment, completeAdhdAssessment } = useAppProgress()

  if (activeAssessment === "autism") {
    return (
      <QuestionView
        type="autism"
        questions={autismQuestions}
        onComplete={completeAutismAssessment}
        onBack={() => setActiveAssessment(null)}
      />
    )
  }

  if (activeAssessment === "adhd") {
    return (
      <QuestionView
        type="adhd"
        questions={adhdQuestions}
        onComplete={completeAdhdAssessment}
        onBack={() => setActiveAssessment(null)}
      />
    )
  }

  return (
    <AssessmentSelector
      onSelect={setActiveAssessment}
      autismDone={autismResult !== null}
      adhdDone={adhdResult !== null}
    />
  )
}
