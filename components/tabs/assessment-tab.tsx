"use client"

import { useState, useCallback } from "react"
import { ChevronRight, ChevronLeft, CheckCircle2, Volume2, VolumeX, Mic, MicOff, Brain, Zap, Lock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useBiosensor, type AssessmentResult } from "@/lib/biosensor-engine"
import { useTextToSpeech, useSpeechToText, matchAnswerToOption } from "@/hooks/use-voice"
import { cn } from "@/lib/utils"

const autismQuestions = [
  {
    id: 1,
    question: "I prefer to do things the same way over and over again.",
    options: [
      { value: "1", label: "Definitely agree" },
      { value: "2", label: "Slightly agree" },
      { value: "3", label: "Slightly disagree" },
      { value: "4", label: "Definitely disagree" },
    ],
  },
  {
    id: 2,
    question: "I frequently get so strongly absorbed in one thing that I lose sight of other things.",
    options: [
      { value: "1", label: "Definitely agree" },
      { value: "2", label: "Slightly agree" },
      { value: "3", label: "Slightly disagree" },
      { value: "4", label: "Definitely disagree" },
    ],
  },
  {
    id: 3,
    question: "I find it easy to read between the lines when someone is talking to me.",
    options: [
      { value: "1", label: "Definitely agree" },
      { value: "2", label: "Slightly agree" },
      { value: "3", label: "Slightly disagree" },
      { value: "4", label: "Definitely disagree" },
    ],
  },
  {
    id: 4,
    question: "I find social situations easy to navigate.",
    options: [
      { value: "1", label: "Definitely agree" },
      { value: "2", label: "Slightly agree" },
      { value: "3", label: "Slightly disagree" },
      { value: "4", label: "Definitely disagree" },
    ],
  },
  {
    id: 5,
    question: "I notice patterns in things that other people do not notice.",
    options: [
      { value: "1", label: "Definitely agree" },
      { value: "2", label: "Slightly agree" },
      { value: "3", label: "Slightly disagree" },
      { value: "4", label: "Definitely disagree" },
    ],
  },
  {
    id: 6,
    question: "I tend to notice details that others do not.",
    options: [
      { value: "1", label: "Definitely agree" },
      { value: "2", label: "Slightly agree" },
      { value: "3", label: "Slightly disagree" },
      { value: "4", label: "Definitely disagree" },
    ],
  },
  {
    id: 7,
    question: "New situations make me anxious or uncomfortable.",
    options: [
      { value: "1", label: "Definitely agree" },
      { value: "2", label: "Slightly agree" },
      { value: "3", label: "Slightly disagree" },
      { value: "4", label: "Definitely disagree" },
    ],
  },
  {
    id: 8,
    question: "I find it hard to work out what someone is thinking or feeling just by looking at their face.",
    options: [
      { value: "1", label: "Definitely agree" },
      { value: "2", label: "Slightly agree" },
      { value: "3", label: "Slightly disagree" },
      { value: "4", label: "Definitely disagree" },
    ],
  },
]

const adhdQuestions = [
  {
    id: 1,
    question: "How often do you have difficulty concentrating on what people say to you, even when they are speaking directly to you?",
    options: [
      { value: "0", label: "Never" },
      { value: "1", label: "Rarely" },
      { value: "2", label: "Sometimes" },
      { value: "3", label: "Often" },
      { value: "4", label: "Very often" },
    ],
  },
  {
    id: 2,
    question: "How often do you leave your seat in meetings or other situations in which you are expected to remain seated?",
    options: [
      { value: "0", label: "Never" },
      { value: "1", label: "Rarely" },
      { value: "2", label: "Sometimes" },
      { value: "3", label: "Often" },
      { value: "4", label: "Very often" },
    ],
  },
  {
    id: 3,
    question: "How often do you have difficulty unwinding and relaxing when you have time to yourself?",
    options: [
      { value: "0", label: "Never" },
      { value: "1", label: "Rarely" },
      { value: "2", label: "Sometimes" },
      { value: "3", label: "Often" },
      { value: "4", label: "Very often" },
    ],
  },
  {
    id: 4,
    question: "When you are in a conversation, how often do you find yourself finishing the sentences of the people you are talking to before they can finish them themselves?",
    options: [
      { value: "0", label: "Never" },
      { value: "1", label: "Rarely" },
      { value: "2", label: "Sometimes" },
      { value: "3", label: "Often" },
      { value: "4", label: "Very often" },
    ],
  },
  {
    id: 5,
    question: "How often do you put things off until the last minute?",
    options: [
      { value: "0", label: "Never" },
      { value: "1", label: "Rarely" },
      { value: "2", label: "Sometimes" },
      { value: "3", label: "Often" },
      { value: "4", label: "Very often" },
    ],
  },
  {
    id: 6,
    question: "How often do you depend on others to keep your life in order and attend to details?",
    options: [
      { value: "0", label: "Never" },
      { value: "1", label: "Rarely" },
      { value: "2", label: "Sometimes" },
      { value: "3", label: "Often" },
      { value: "4", label: "Very often" },
    ],
  },
  {
    id: 7,
    question: "How often do you have trouble wrapping up the final details of a project, once the challenging parts have been done?",
    options: [
      { value: "0", label: "Never" },
      { value: "1", label: "Rarely" },
      { value: "2", label: "Sometimes" },
      { value: "3", label: "Often" },
      { value: "4", label: "Very often" },
    ],
  },
  {
    id: 8,
    question: "How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?",
    options: [
      { value: "0", label: "Never" },
      { value: "1", label: "Rarely" },
      { value: "2", label: "Sometimes" },
      { value: "3", label: "Often" },
      { value: "4", label: "Very often" },
    ],
  },
]

function computeAutismResult(answers: Record<number, string>): AssessmentResult {
  let score = 0
  for (const [qId, val] of Object.entries(answers)) {
    const num = parseInt(qId)
    const v = parseInt(val)
    // Questions 3,4 are reverse-scored
    if (num === 3 || num === 4) {
      if (v >= 3) score += 1
    } else {
      if (v <= 2) score += 1
    }
  }
  const category: "low" | "moderate" | "high" = score >= 6 ? "high" : score >= 3 ? "moderate" : "low"

  const strengthsByCategory: Record<string, string[]> = {
    high: ["Exceptional pattern recognition", "Deep systematic thinking", "Intense focus on interests", "Strong attention to detail"],
    moderate: ["Good analytical thinking", "Reliable and consistent", "Strong observational skills", "Dedicated to areas of interest"],
    low: ["Flexible social skills", "Adaptable communication", "Broad interest range", "Strong social intuition"],
  }
  const growByCategory: Record<string, string[]> = {
    high: ["Social communication flexibility", "Transition management", "Sensory regulation strategies", "Executive function support"],
    moderate: ["Social cue reading in new contexts", "Flexible routine building", "Sensory awareness", "Stress management tools"],
    low: ["Deepening focus strategies", "Structured planning techniques", "Building consistent routines", "Leveraging detail orientation"],
  }
  const actionsByCategory: Record<string, string[]> = {
    high: ["Create a structured daily visual schedule", "Identify and prepare for sensory triggers", "Build a social scripts toolkit", "Set up a calm-down space at home and work", "Practice transitions with timers and warnings"],
    moderate: ["Develop a flexible routine with built-in buffers", "Practice reading social cues in safe settings", "Use visual supports for task management", "Build a sensory toolkit for overwhelming moments", "Connect with a neurodivergent peer group"],
    low: ["Explore structured productivity systems", "Try time-blocking techniques", "Develop a journaling or reflection practice", "Experiment with focused deep-work sessions", "Build awareness of your cognitive patterns"],
  }

  return {
    type: "autism",
    score,
    category,
    strengths: strengthsByCategory[category],
    areasToGrow: growByCategory[category],
    suggestedActions: actionsByCategory[category],
  }
}

function computeAdhdResult(answers: Record<number, string>): AssessmentResult {
  let score = 0
  for (const val of Object.values(answers)) {
    score += parseInt(val)
  }
  const category: "low" | "moderate" | "high" = score >= 20 ? "high" : score >= 10 ? "moderate" : "low"

  const strengthsByCategory: Record<string, string[]> = {
    high: ["High energy and enthusiasm", "Creative divergent thinking", "Ability to hyperfocus on passion projects", "Quick thinking under pressure"],
    moderate: ["Good creative problem-solving", "Adaptable multitasker", "Energetic and spontaneous", "Strong in fast-paced environments"],
    low: ["Steady focus and attention", "Good impulse regulation", "Strong task completion skills", "Consistent work patterns"],
  }
  const growByCategory: Record<string, string[]> = {
    high: ["Sustained attention on non-preferred tasks", "Impulse management techniques", "Time awareness skills", "Organization and planning systems"],
    moderate: ["Task prioritization strategies", "Break management", "Focus anchoring techniques", "Routine consistency"],
    low: ["Boosting creative flexibility", "Embracing spontaneity", "Building diverse task engagement", "Exploring new working styles"],
  }
  const actionsByCategory: Record<string, string[]> = {
    high: ["Use body-doubling or accountability partners daily", "Set up external timers for all tasks", "Break every goal into 5-minute micro-tasks", "Create a high-stimulation workspace", "Use movement breaks every 25 minutes"],
    moderate: ["Try the Pomodoro technique with varied intervals", "Keep a daily top-3 priority list", "Use fidget tools during focused work", "Build in transition rituals between tasks", "Schedule your hardest tasks during peak energy"],
    low: ["Explore creative brainstorming techniques", "Try working in new environments occasionally", "Build a flexible daily intention list", "Experiment with collaborative working sessions", "Track your energy patterns for optimization"],
  }

  return {
    type: "adhd",
    score,
    category,
    strengths: strengthsByCategory[category],
    areasToGrow: growByCategory[category],
    suggestedActions: actionsByCategory[category],
  }
}

type AssessmentType = "autism" | "adhd"
type Phase = "select" | "quiz" | "results"

export function AssessmentTab() {
  const [phase, setPhase] = useState<Phase>("select")
  const [selectedType, setSelectedType] = useState<AssessmentType | null>(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [autismAnswers, setAutismAnswers] = useState<Record<number, string>>({})
  const [adhdAnswers, setAdhdAnswers] = useState<Record<number, string>>({})
  const [autismResult, setAutismResult] = useState<AssessmentResult | null>(null)
  const [adhdResult, setAdhdResult] = useState<AssessmentResult | null>(null)
  const { recordClick, adaptiveMode, stressLevel, assessmentCompleted, completeAssessment, resetAssessment } = useBiosensor()
  const { speak, stop, isSpeaking } = useTextToSpeech()
  const { startListening, isListening } = useSpeechToText()
  const isStressed = adaptiveMode && stressLevel === "high"

  const questions = selectedType === "autism" ? autismQuestions : adhdQuestions
  const answers = selectedType === "autism" ? autismAnswers : adhdAnswers
  const setAnswers = selectedType === "autism" ? setAutismAnswers : setAdhdAnswers
  const progress = phase === "quiz" ? ((Object.keys(answers).length) / questions.length) * 100 : 0
  const q = phase === "quiz" ? questions[currentQ] : null

  const handleVoiceAnswer = useCallback((text: string) => {
    if (!q) return
    const matched = matchAnswerToOption(text, q.options)
    if (matched) {
      setAnswers((prev: Record<number, string>) => ({ ...prev, [q.id]: matched }))
    }
  }, [q, setAnswers])

  const finishQuiz = () => {
    if (selectedType === "autism") {
      const result = computeAutismResult(autismAnswers)
      setAutismResult(result)
      if (adhdResult) {
        completeAssessment([result, adhdResult])
      }
    } else {
      const result = computeAdhdResult(adhdAnswers)
      setAdhdResult(result)
      if (autismResult) {
        completeAssessment([autismResult, result])
      }
    }
    setPhase("results")
    stop()
  }

  const startAssessment = (type: AssessmentType) => {
    recordClick()
    setSelectedType(type)
    setCurrentQ(0)
    setPhase("quiz")
  }

  const handleRetakeAll = () => {
    recordClick()
    resetAssessment()
    setAutismAnswers({})
    setAdhdAnswers({})
    setAutismResult(null)
    setAdhdResult(null)
    setSelectedType(null)
    setPhase("select")
  }

  const bothComplete = !!autismResult && !!adhdResult

  // --- Selection Phase ---
  if (phase === "select") {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className={cn("text-xl font-semibold text-foreground", isStressed && "text-lg")}>
            Neurodivergent Self-Assessment
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Complete both assessments to unlock your personalized Life Map. These are self-reflection tools, not diagnostic instruments.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Autism Card */}
          <Card className={cn(
            "cursor-pointer transition-all hover:shadow-md",
            autismResult && "border-success/40 bg-success/5"
          )}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#264653]/10">
                  <Brain className="h-5 w-5 text-[#264653]" />
                </div>
                <div>
                  <CardTitle className="text-base">Autism Spectrum</CardTitle>
                  <CardDescription className="text-xs">Structured self-reflection (AQ-inspired)</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Explore patterns in social communication, sensory processing, routine preferences, and attention to detail.
              </p>
              {autismResult ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="text-sm font-medium text-success">Completed</span>
                  <Badge variant="outline" className="ml-auto text-xs capitalize">{autismResult.category} traits</Badge>
                </div>
              ) : (
                <Button onClick={() => startAssessment("autism")} className="w-full gap-2">
                  <Brain className="h-4 w-4" />
                  Begin Assessment
                </Button>
              )}
            </CardContent>
          </Card>

          {/* ADHD Card */}
          <Card className={cn(
            "cursor-pointer transition-all hover:shadow-md",
            adhdResult && "border-success/40 bg-success/5"
          )}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e9c46a]/20">
                  <Zap className="h-5 w-5 text-[#c4963a]" />
                </div>
                <div>
                  <CardTitle className="text-base">ADHD</CardTitle>
                  <CardDescription className="text-xs">Self-report scale (ASRS-inspired)</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Reflect on attention, hyperactivity, impulsivity patterns, and executive function experiences.
              </p>
              {adhdResult ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="text-sm font-medium text-success">Completed</span>
                  <Badge variant="outline" className="ml-auto text-xs capitalize">{adhdResult.category} traits</Badge>
                </div>
              ) : (
                <Button onClick={() => startAssessment("adhd")} className="w-full gap-2">
                  <Zap className="h-4 w-4" />
                  Begin Assessment
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {bothComplete && !assessmentCompleted && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">Both assessments complete!</p>
                  <p className="text-xs text-muted-foreground">Your Life Map is now ready to unlock.</p>
                </div>
              </div>
              <Button size="sm" onClick={() => completeAssessment([autismResult!, adhdResult!])}>
                Unlock Life Map
              </Button>
            </CardContent>
          </Card>
        )}

        {assessmentCompleted && (
          <div className="flex flex-col gap-3">
            <Card className="border-success/30 bg-success/5">
              <CardContent className="flex items-center gap-3 py-4">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <div>
                  <p className="text-sm font-medium text-foreground">Assessments Complete</p>
                  <p className="text-xs text-muted-foreground">Your personalized Life Map is unlocked. Switch to the Life Map tab to explore.</p>
                </div>
              </CardContent>
            </Card>
            <Button variant="outline" size="sm" onClick={handleRetakeAll}>
              Retake All Assessments
            </Button>
          </div>
        )}
      </div>
    )
  }

  // --- Quiz Phase ---
  if (phase === "quiz" && q) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {selectedType === "autism" ? <Brain className="h-4 w-4 text-[#264653]" /> : <Zap className="h-4 w-4 text-[#c4963a]" />}
              <h2 className={cn("text-lg font-semibold text-foreground", isStressed && "text-base")}>
                {selectedType === "autism" ? "Autism Assessment" : "ADHD Assessment"}
              </h2>
            </div>
            <span className="text-sm text-muted-foreground">
              {currentQ + 1} / {questions.length}
            </span>
          </div>
          <Progress value={progress} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base leading-relaxed">{q.question}</CardTitle>
            {/* Voice controls */}
            <div className="flex items-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => isSpeaking ? stop() : speak(q.question)}
                className="gap-1.5 text-xs"
                aria-label={isSpeaking ? "Stop reading question" : "Listen to question"}
              >
                {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                {isSpeaking ? "Stop" : "Listen"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => isListening ? undefined : startListening(handleVoiceAnswer)}
                className={cn("gap-1.5 text-xs", isListening && "border-primary text-primary")}
                aria-label={isListening ? "Listening for answer" : "Answer with voice"}
              >
                {isListening ? <MicOff className="h-3.5 w-3.5 animate-pulse" /> : <Mic className="h-3.5 w-3.5" />}
                {isListening ? "Listening..." : "Voice Answer"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={answers[q.id] || ""}
              onValueChange={(v) => {
                recordClick()
                setAnswers((prev: Record<number, string>) => ({ ...prev, [q.id]: v }))
              }}
              className="flex flex-col gap-3"
            >
              {q.options.map((opt) => (
                <div key={opt.value} className={cn(
                  "flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50",
                  answers[q.id] === opt.value && "border-primary/40 bg-primary/5"
                )}>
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
            onClick={() => {
              recordClick()
              if (currentQ === 0) {
                setPhase("select")
                stop()
              } else {
                setCurrentQ(c => c - 1)
              }
            }}
            className="gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            {currentQ === 0 ? "Back" : "Previous"}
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
              onClick={() => { recordClick(); finishQuiz() }}
            >
              See Results
            </Button>
          )}
        </div>
      </div>
    )
  }

  // --- Results Phase ---
  const currentResult = selectedType === "autism" ? autismResult : adhdResult
  if (phase === "results" && currentResult) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <CheckCircle2 className="h-12 w-12 text-success" />
          <h2 className="text-2xl font-bold text-foreground">
            {selectedType === "autism" ? "Autism" : "ADHD"} Profile
          </h2>
          <Badge className="bg-primary text-primary-foreground text-sm px-4 py-1 capitalize">
            {currentResult.category} Traits Indicated
          </Badge>
          <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
            This is a self-reflection tool and not a clinical diagnosis. Please consult a professional for formal evaluation.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {currentResult.strengths.map((s) => (
                <li key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-success shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Areas to Develop</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {currentResult.areasToGrow.map((s) => (
                <li key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#e9c46a] shrink-0" />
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
              {currentResult.suggestedActions.map((s) => (
                <li key={s} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                  <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3">
          <Button variant="outline" className="flex-1" onClick={() => { setPhase("select"); stop() }}>
            {bothComplete ? "View Assessments" : "Take Next Assessment"}
          </Button>
        </div>
      </div>
    )
  }

  return null
}
