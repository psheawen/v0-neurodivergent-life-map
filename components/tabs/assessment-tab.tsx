"use client"

import { useState, useEffect } from "react"
import {
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Brain,
  Zap,
  Sparkles,
  Lock,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useBiosensor } from "@/lib/biosensor-engine"
import { useAssessment, type AssessmentResult } from "@/lib/assessment-context"
import { useVoice, matchTranscriptToOption } from "@/hooks/use-voice"
import { cn } from "@/lib/utils"

/* ───── Question banks ───── */

interface Question {
  id: number
  question: string
  options: { value: string; label: string }[]
  category: string
}

const autismQuestions: Question[] = [
  {
    id: 1,
    question: "How important is routine and predictability in your daily life?",
    options: [
      { value: "a", label: "Extremely important - I feel unsettled without it" },
      { value: "b", label: "Quite important - I prefer structure but can adapt" },
      { value: "c", label: "Somewhat important - I like some structure" },
      { value: "d", label: "Not very important - I prefer spontaneity" },
    ],
    category: "routine",
  },
  {
    id: 2,
    question: "How do you experience sensory input like bright lights, loud sounds, or certain textures?",
    options: [
      { value: "a", label: "Very intensely - I often feel overwhelmed" },
      { value: "b", label: "More than most people - I notice and avoid certain stimuli" },
      { value: "c", label: "Sometimes it bothers me, sometimes not" },
      { value: "d", label: "I rarely notice sensory input as a problem" },
    ],
    category: "sensory",
  },
  {
    id: 3,
    question: "When talking to others, how do you feel about reading social cues (body language, tone)?",
    options: [
      { value: "a", label: "I often miss them and rely on direct communication" },
      { value: "b", label: "I can read them with effort but it is tiring" },
      { value: "c", label: "I sometimes miss subtle cues but manage" },
      { value: "d", label: "I find social cues fairly natural to read" },
    ],
    category: "social",
  },
  {
    id: 4,
    question: "How do you approach topics or subjects that interest you deeply?",
    options: [
      { value: "a", label: "I dive in completely and learn everything I can" },
      { value: "b", label: "I spend a lot of time but balance with other things" },
      { value: "c", label: "I enjoy learning but do not go extremely deep" },
      { value: "d", label: "I have broad interests but not intense focus on one" },
    ],
    category: "interests",
  },
  {
    id: 5,
    question: "How do unexpected changes to your plans affect you?",
    options: [
      { value: "a", label: "Very distressing - I need time to adjust" },
      { value: "b", label: "Uncomfortable but I can cope with support" },
      { value: "c", label: "Mildly annoying but I adapt quickly" },
      { value: "d", label: "I usually handle changes without difficulty" },
    ],
    category: "flexibility",
  },
  {
    id: 6,
    question: "How do you prefer to communicate your thoughts and ideas?",
    options: [
      { value: "a", label: "Writing or typing - I express myself better in text" },
      { value: "b", label: "One-on-one conversations with familiar people" },
      { value: "c", label: "Small groups where I feel comfortable" },
      { value: "d", label: "I am comfortable in most communication settings" },
    ],
    category: "communication",
  },
  {
    id: 7,
    question: "How do you handle the need for alone time or personal space?",
    options: [
      { value: "a", label: "Essential - I need significant daily alone time to recharge" },
      { value: "b", label: "Important - I need regular breaks from social interaction" },
      { value: "c", label: "Moderate - I enjoy alone time but also like company" },
      { value: "d", label: "Minimal - I generally prefer being around others" },
    ],
    category: "energy",
  },
  {
    id: 8,
    question: "When noticing details, patterns, or small changes in your environment, how observant are you?",
    options: [
      { value: "a", label: "Extremely - I notice things others completely miss" },
      { value: "b", label: "Very - I often spot patterns and details" },
      { value: "c", label: "Average - I notice some things" },
      { value: "d", label: "Below average - I tend to see the big picture instead" },
    ],
    category: "perception",
  },
  {
    id: 9,
    question: "How do you feel about eye contact during conversations?",
    options: [
      { value: "a", label: "Very uncomfortable - I actively avoid it" },
      { value: "b", label: "I can do it but it feels unnatural and draining" },
      { value: "c", label: "Somewhat comfortable depending on the person" },
      { value: "d", label: "Generally comfortable with eye contact" },
    ],
    category: "social",
  },
  {
    id: 10,
    question: "How do you experience empathy and emotions?",
    options: [
      { value: "a", label: "I feel others' emotions very deeply, sometimes overwhelmingly" },
      { value: "b", label: "I care deeply but express empathy in my own way" },
      { value: "c", label: "I relate to others' feelings moderately" },
      { value: "d", label: "I understand emotions logically more than feeling them" },
    ],
    category: "emotional",
  },
]

const adhdQuestions: Question[] = [
  {
    id: 1,
    question: "How often do you have trouble sustaining attention on tasks or activities?",
    options: [
      { value: "a", label: "Very often - my mind wanders constantly" },
      { value: "b", label: "Often - I struggle unless the task is very engaging" },
      { value: "c", label: "Sometimes - depending on the task and day" },
      { value: "d", label: "Rarely - I can usually maintain focus" },
    ],
    category: "inattention",
  },
  {
    id: 2,
    question: "How do you experience your internal energy levels throughout the day?",
    options: [
      { value: "a", label: "Very unpredictable - huge swings between wired and exhausted" },
      { value: "b", label: "Somewhat variable - I have clear high and low periods" },
      { value: "c", label: "Moderately steady with occasional dips" },
      { value: "d", label: "Generally consistent throughout the day" },
    ],
    category: "hyperactivity",
  },
  {
    id: 3,
    question: "How often do you act or speak impulsively, before thinking things through?",
    options: [
      { value: "a", label: "Very often - I frequently interrupt or blurt things out" },
      { value: "b", label: "Often - I catch myself but not always in time" },
      { value: "c", label: "Sometimes - in certain situations" },
      { value: "d", label: "Rarely - I usually think before I speak or act" },
    ],
    category: "impulsivity",
  },
  {
    id: 4,
    question: "How would you describe your relationship with time and deadlines?",
    options: [
      { value: "a", label: "Time is invisible to me - I am always running late" },
      { value: "b", label: "I struggle with time but use alarms and reminders" },
      { value: "c", label: "I occasionally misjudge time but mostly manage" },
      { value: "d", label: "I am generally good with time management" },
    ],
    category: "time",
  },
  {
    id: 5,
    question: "How do you handle organizing tasks, belongings, and responsibilities?",
    options: [
      { value: "a", label: "Extremely difficult - I lose things and forget tasks constantly" },
      { value: "b", label: "Challenging - I need external systems to stay organized" },
      { value: "c", label: "Manageable with some effort and tools" },
      { value: "d", label: "Organization comes fairly naturally to me" },
    ],
    category: "organization",
  },
  {
    id: 6,
    question: "Do you experience hyperfocus - becoming so absorbed in something that you lose track of everything else?",
    options: [
      { value: "a", label: "Yes, frequently - I forget to eat, sleep, or do other tasks" },
      { value: "b", label: "Yes, sometimes - on topics I find very interesting" },
      { value: "c", label: "Occasionally - when something really captures me" },
      { value: "d", label: "Rarely or never" },
    ],
    category: "hyperfocus",
  },
  {
    id: 7,
    question: "How do you feel when you have to sit still or wait for extended periods?",
    options: [
      { value: "a", label: "Extremely restless - I need to move or fidget" },
      { value: "b", label: "Uncomfortable - I fidget and feel antsy" },
      { value: "c", label: "A little restless but I can manage" },
      { value: "d", label: "Generally comfortable with sitting still" },
    ],
    category: "hyperactivity",
  },
  {
    id: 8,
    question: "How do you feel about starting new tasks or projects versus finishing them?",
    options: [
      { value: "a", label: "I love starting but almost never finish" },
      { value: "b", label: "Starting is easy but finishing takes great effort" },
      { value: "c", label: "I sometimes struggle with follow-through" },
      { value: "d", label: "I generally complete what I start" },
    ],
    category: "follow-through",
  },
  {
    id: 9,
    question: "How does your emotional state change throughout the day?",
    options: [
      { value: "a", label: "Very rapidly - intense highs and frustrating lows" },
      { value: "b", label: "Noticeably - my mood shifts with events and stimulation" },
      { value: "c", label: "Moderately - some ups and downs" },
      { value: "d", label: "Pretty stable throughout the day" },
    ],
    category: "emotional",
  },
  {
    id: 10,
    question: "How do you handle multiple tasks or instructions given at once?",
    options: [
      { value: "a", label: "Very poorly - I forget most and feel overwhelmed" },
      { value: "b", label: "Struggling - I need to write things down immediately" },
      { value: "c", label: "Okay if I focus - I may miss one or two" },
      { value: "d", label: "Fine - I can keep track of multiple things" },
    ],
    category: "working-memory",
  },
]

/* ───── Scoring ───── */

function scoreAnswers(answers: Record<number, string>): number {
  let score = 0
  for (const v of Object.values(answers)) {
    if (v === "a") score += 3
    else if (v === "b") score += 2
    else if (v === "c") score += 1
  }
  return score
}

function computeAutismResult(answers: Record<number, string>): AssessmentResult {
  const score = scoreAnswers(answers)
  if (score >= 22) {
    return {
      profile: "Detail-Oriented Thinker",
      strengths: [
        "Exceptional pattern recognition and attention to detail",
        "Deep focus on topics of genuine interest",
        "Systematic and logical problem-solving",
        "Strong sense of fairness and consistency",
      ],
      areasToGrow: [
        "Navigating unpredictable social situations",
        "Managing sensory overwhelm in busy environments",
        "Adapting to sudden changes in routine",
      ],
      suggestedActions: [
        "Create a sensory toolkit (noise-cancelling headphones, fidgets, sunglasses)",
        "Develop social scripts for common situations",
        "Build a visual daily schedule with buffer time for transitions",
        "Identify and lean into your special interests as career strengths",
      ],
    }
  } else if (score >= 14) {
    return {
      profile: "Balanced Navigator",
      strengths: [
        "Good balance of focus and flexibility",
        "Observant and detail-aware",
        "Thoughtful communicator when given time",
        "Strong in structured environments",
      ],
      areasToGrow: [
        "Building confidence in social settings",
        "Managing energy across different tasks",
        "Recognizing sensory needs before overload",
      ],
      suggestedActions: [
        "Practice identifying early signs of overwhelm",
        "Use written communication when verbal feels draining",
        "Schedule regular alone time to recharge",
        "Explore interests that combine depth with social connection",
      ],
    }
  }
  return {
    profile: "Flexible Connector",
    strengths: [
      "Social adaptability and ease in groups",
      "Broad range of interests and skills",
      "Comfortable with change and new experiences",
      "Natural communicator",
    ],
    areasToGrow: [
      "Deepening focus on fewer interests",
      "Building consistent routines",
      "Recognizing subtle sensory preferences",
    ],
    suggestedActions: [
      "Experiment with adding small routines for grounding",
      "Try journaling to notice patterns in energy and mood",
      "Explore whether any specific interests could become strengths",
      "Build a support network that respects your communication style",
    ],
  }
}

function computeAdhdResult(answers: Record<number, string>): AssessmentResult {
  const score = scoreAnswers(answers)
  if (score >= 22) {
    return {
      profile: "Dynamic Innovator",
      strengths: [
        "Incredible creative energy and idea generation",
        "Hyperfocus superpower for engaging tasks",
        "Quick thinking and ability to adapt in the moment",
        "Resilience and persistence despite challenges",
      ],
      areasToGrow: [
        "Sustaining attention on less-engaging tasks",
        "Time awareness and deadline management",
        "Completing projects through to the finish line",
      ],
      suggestedActions: [
        "Use body-doubling or co-working for focus sessions",
        "Break every task into tiny visible next-actions",
        "Set up external time anchors (timers, alarms, calendar blocks)",
        "Leverage your hyperfocus by scheduling passion projects strategically",
      ],
    }
  } else if (score >= 14) {
    return {
      profile: "Adaptive Multi-tasker",
      strengths: [
        "Ability to juggle multiple projects",
        "Good at generating momentum on new ideas",
        "Flexible thinking under pressure",
        "Creative problem-solving approach",
      ],
      areasToGrow: [
        "Maintaining organization systems consistently",
        "Managing emotional regulation during stress",
        "Following through without external accountability",
      ],
      suggestedActions: [
        "Try the Pomodoro technique with varying intervals",
        "Use a simple daily top-3 priority list",
        "Build wind-down rituals between tasks and activities",
        "Find an accountability partner or group",
      ],
    }
  }
  return {
    profile: "Steady Builder",
    strengths: [
      "Generally consistent focus and follow-through",
      "Able to manage time with basic tools",
      "Comfortable with routine tasks",
      "Reliable in structured environments",
    ],
    areasToGrow: [
      "Recognizing subtle attention patterns",
      "Optimizing peak energy windows",
      "Building flexibility into rigid schedules",
    ],
    suggestedActions: [
      "Track energy and focus levels for one week to spot patterns",
      "Experiment with task batching for similar activities",
      "Add small rewards after completing challenging tasks",
      "Consider whether some struggles are environmental, not personal",
    ],
  }
}

/* ───── Sub-components ───── */

function AssessmentTypeSelector({
  onSelect,
  autismDone,
  adhdDone,
}: {
  onSelect: (type: "autism" | "adhd") => void
  autismDone: boolean
  adhdDone: boolean
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-xl font-semibold text-foreground text-balance">
          Choose Your Assessment
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Complete both assessments to unlock your personalized Life Map. Take your time -- there are no wrong answers.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card
          className={cn(
            "cursor-pointer border-border/60 transition-all hover:shadow-md",
            autismDone && "border-success/40 bg-success/5"
          )}
          onClick={() => onSelect("autism")}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                autismDone ? "bg-success/10" : "bg-primary/10"
              )}>
                {autismDone ? (
                  <CheckCircle2 className="h-6 w-6 text-success" />
                ) : (
                  <Brain className="h-6 w-6 text-primary" />
                )}
              </div>
              <div>
                <CardTitle className="text-base">Autism Assessment</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {autismDone ? "Completed" : "10 questions"}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Explore your sensory experiences, social communication style, routines, and thinking patterns.
            </p>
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
              <div className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                adhdDone ? "bg-success/10" : "bg-accent/10"
              )}>
                {adhdDone ? (
                  <CheckCircle2 className="h-6 w-6 text-success" />
                ) : (
                  <Zap className="h-6 w-6 text-accent" />
                )}
              </div>
              <div>
                <CardTitle className="text-base">ADHD Assessment</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {adhdDone ? "Completed" : "10 questions"}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Understand your attention patterns, energy levels, impulsivity, and organizational style.
            </p>
          </CardContent>
        </Card>
      </div>

      {(autismDone || adhdDone) && !autismDone && (
        <p className="text-center text-sm text-muted-foreground">
          Complete the Autism assessment to unlock your Life Map.
        </p>
      )}
      {(autismDone || adhdDone) && !adhdDone && (
        <p className="text-center text-sm text-muted-foreground">
          Complete the ADHD assessment to unlock your Life Map.
        </p>
      )}
    </div>
  )
}

function QuestionView({
  questions,
  assessmentType,
  onComplete,
  onBack,
}: {
  questions: Question[]
  assessmentType: "autism" | "adhd"
  onComplete: (answers: Record<number, string>) => void
  onBack: () => void
}) {
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const { recordClick } = useBiosensor()
  const { speaking, listening, transcript, supported, speakText, stopSpeaking, startListening, stopListening, resetTranscript } = useVoice()

  const progress = (Object.keys(answers).length / questions.length) * 100
  const q = questions[currentQ]

  // Auto-match voice transcript to options
  useEffect(() => {
    if (!transcript) return
    const match = matchTranscriptToOption(transcript, q.options)
    if (match) {
      setAnswers(prev => ({ ...prev, [q.id]: match }))
    }
  }, [transcript, q.options, q.id])

  const handleNext = () => {
    recordClick()
    resetTranscript()
    if (currentQ < questions.length - 1) {
      setCurrentQ(c => c + 1)
    } else {
      onComplete(answers)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 px-2">
              <ChevronLeft className="h-4 w-4" />
              Back
            </Button>
            <Badge variant="outline" className="capitalize">
              {assessmentType} Assessment
            </Badge>
          </div>
          <span className="text-sm text-muted-foreground">
            {currentQ + 1} / {questions.length}
          </span>
        </div>
        <Progress value={progress} />
      </div>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-base leading-relaxed">{q.question}</CardTitle>
          <div className="flex items-center gap-2 pt-1">
            <Badge variant="outline" className="w-fit text-xs">{q.category}</Badge>
            {supported.tts && (
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-xs h-7 px-2"
                onClick={() => speaking ? stopSpeaking() : speakText(q.question + ". Options: " + q.options.map((o, i) => `${i + 1}. ${o.label}`).join(". "))}
                aria-label={speaking ? "Stop reading" : "Listen to question"}
              >
                {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                {speaking ? "Stop" : "Listen"}
              </Button>
            )}
            {supported.stt && (
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "gap-1.5 text-xs h-7 px-2",
                  listening && "text-destructive"
                )}
                onClick={() => {
                  if (listening) {
                    stopListening()
                  } else {
                    resetTranscript()
                    startListening()
                  }
                }}
                aria-label={listening ? "Stop voice input" : "Answer with voice"}
              >
                {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                {listening ? "Stop" : "Voice"}
              </Button>
            )}
          </div>
          {transcript && (
            <p className="text-xs text-muted-foreground mt-1 italic">
              {"Heard: \""}{transcript}{"\""}
            </p>
          )}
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
              <div
                key={opt.value}
                className={cn(
                  "flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50",
                  answers[q.id] === opt.value && "border-primary/40 bg-primary/5"
                )}
              >
                <RadioGroupItem value={opt.value} id={`${assessmentType}-q${q.id}-${opt.value}`} />
                <Label
                  htmlFor={`${assessmentType}-q${q.id}-${opt.value}`}
                  className="cursor-pointer text-sm leading-relaxed"
                >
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
          onClick={() => { recordClick(); resetTranscript(); setCurrentQ(c => c - 1) }}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button
          disabled={!answers[q.id]}
          onClick={handleNext}
          className="gap-2"
        >
          {currentQ < questions.length - 1 ? "Next" : "See Results"}
          {currentQ < questions.length - 1 && <ChevronRight className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}

function ResultsView({
  result,
  assessmentType,
  bothDone,
  onRetake,
  onBack,
}: {
  result: AssessmentResult
  assessmentType: "autism" | "adhd"
  bothDone: boolean
  onRetake: () => void
  onBack: () => void
}) {
  const { supported, speaking, speakText, stopSpeaking } = useVoice()

  const fullText = `Your profile is ${result.profile}. Your strengths include: ${result.strengths.join(", ")}. Areas to grow: ${result.areasToGrow.join(", ")}. Suggested actions: ${result.suggestedActions.join(". ")}.`

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <CheckCircle2 className="h-12 w-12 text-success" />
        <h2 className="text-2xl font-bold text-foreground">
          {assessmentType === "autism" ? "Autism" : "ADHD"} Profile Complete
        </h2>
        <Badge className="bg-primary text-primary-foreground text-sm px-4 py-1">{result.profile}</Badge>
        {supported.tts && (
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-xs"
            onClick={() => speaking ? stopSpeaking() : speakText(fullText)}
          >
            {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            {speaking ? "Stop Reading" : "Listen to Results"}
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your Strengths</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-2">
            {result.strengths.map((s) => (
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
          <CardTitle className="text-base">Areas to Grow</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-2">
            {result.areasToGrow.map((s) => (
              <li key={s} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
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
            {result.suggestedActions.map((s) => (
              <li key={s} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {s}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {bothDone && (
        <Card className="border-success/40 bg-success/5">
          <CardContent className="flex items-center gap-4 py-5">
            <Sparkles className="h-8 w-8 text-success shrink-0" />
            <div>
              <p className="font-semibold text-foreground">Life Map Unlocked</p>
              <p className="text-sm text-muted-foreground">
                Both assessments are complete. Head to the Life Map tab to see your personalized journey.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={onBack}>
          Back to Assessments
        </Button>
        <Button variant="ghost" onClick={onRetake} className="text-muted-foreground">
          Retake
        </Button>
      </div>
    </div>
  )
}

/* ───── Main component ───── */

export function AssessmentTab() {
  const [activeView, setActiveView] = useState<"selector" | "autism" | "adhd" | "autism-result" | "adhd-result">("selector")
  const {
    autismCompleted,
    adhdCompleted,
    autismResult,
    adhdResult,
    bothCompleted,
    setAutismResult,
    setAdhdResult,
    resetAssessment,
  } = useAssessment()
  const { adaptiveMode, stressLevel } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  if (activeView === "autism") {
    return (
      <div className={cn(isStressed && "text-base")}>
        <QuestionView
          questions={autismQuestions}
          assessmentType="autism"
          onComplete={(answers) => {
            setAutismResult(computeAutismResult(answers))
            setActiveView("autism-result")
          }}
          onBack={() => setActiveView("selector")}
        />
      </div>
    )
  }

  if (activeView === "adhd") {
    return (
      <div className={cn(isStressed && "text-base")}>
        <QuestionView
          questions={adhdQuestions}
          assessmentType="adhd"
          onComplete={(answers) => {
            setAdhdResult(computeAdhdResult(answers))
            setActiveView("adhd-result")
          }}
          onBack={() => setActiveView("selector")}
        />
      </div>
    )
  }

  if (activeView === "autism-result" && autismResult) {
    return (
      <ResultsView
        result={autismResult}
        assessmentType="autism"
        bothDone={bothCompleted}
        onRetake={() => {
          resetAssessment("autism")
          setActiveView("autism")
        }}
        onBack={() => setActiveView("selector")}
      />
    )
  }

  if (activeView === "adhd-result" && adhdResult) {
    return (
      <ResultsView
        result={adhdResult}
        assessmentType="adhd"
        bothDone={bothCompleted}
        onRetake={() => {
          resetAssessment("adhd")
          setActiveView("adhd")
        }}
        onBack={() => setActiveView("selector")}
      />
    )
  }

  return (
    <div className={cn(isStressed && "text-base")}>
      <AssessmentTypeSelector
        onSelect={(type) => {
          if (type === "autism" && autismCompleted) {
            setActiveView("autism-result")
          } else if (type === "adhd" && adhdCompleted) {
            setActiveView("adhd-result")
          } else {
            setActiveView(type)
          }
        }}
        autismDone={autismCompleted}
        adhdDone={adhdCompleted}
      />

      {!bothCompleted && (
        <div className="mt-6 flex items-center gap-3 rounded-lg border border-border/60 bg-muted/30 p-4">
          <Lock className="h-5 w-5 text-muted-foreground shrink-0" />
          <p className="text-sm text-muted-foreground">
            Complete both assessments to unlock your personalized Life Map.
          </p>
        </div>
      )}
    </div>
  )
}
