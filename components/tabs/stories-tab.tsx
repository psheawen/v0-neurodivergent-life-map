"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { Quote, Filter, BookOpen, ChevronLeft, ChevronRight, X, Lightbulb, Heart, Leaf, Star, Sparkles, Volume2, VolumeX } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { VoiceControls } from "@/components/voice-controls"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

const typeIcons: Record<string, typeof Sparkles> = {
  "ADHD": Lightbulb,
  "Autism": Star,
  "Dyslexia": BookOpen,
  "ADHD + Autism": Sparkles,
  "Dyspraxia": Heart,
}

const typeEmojis: Record<string, string> = {
  "ADHD": "lightning bolt",
  "Autism": "star",
  "Dyslexia": "open book",
  "ADHD + Autism": "sparkles",
  "Dyspraxia": "heart",
}

const stories = [
  {
    name: "Alex R.",
    type: "ADHD",
    role: "Software Developer",
    avatar: "AR",
    tagline: "From scattered to supercharged",
    emojis: ["seedling", "lightning bolt", "laptop", "sparkles"],
    quote: "I always thought my brain was broken. Then I learned that hyperfocus is actually a superpower in coding. The key was finding the right environment and building systems that work with my brain, not against it.",
    storyParagraphs: [
      "Growing up, I was told I was lazy and unfocused. Teachers said I had so much potential if I would just try harder.",
      "What they did not see was how hard I was already trying. Every day was a battle between what my brain wanted to do and what everyone expected of me.",
      "When I discovered programming, everything changed. My ability to hyperfocus meant I could solve complex problems for hours without stopping.",
      "The challenge was building structure around my strengths. I learned about time-boxing, body-doubling, and creating environments that minimized distractions.",
      "Now, with the right tools and understanding, I thrive in ways I never imagined. My ADHD is not a deficit. It is a different operating system.",
    ],
    strengths: ["Hyperfocus", "Creative problem-solving", "Pattern recognition"],
    tip: "I use body-doubling sessions and time-boxing. Noise-cancelling headphones changed my life. Start with one small system that works for you, then build from there.",
  },
  {
    name: "Sam K.",
    type: "Autism",
    role: "Data Analyst",
    avatar: "SK",
    tagline: "Precision as a superpower",
    emojis: ["magnifying glass", "chart increasing", "brain", "blue heart"],
    quote: "My attention to detail and systematic thinking are exactly what data analysis needs. I found my niche by leaning into what others called being too precise.",
    storyParagraphs: [
      "For years, I masked my differences to fit in. It was exhausting, like performing a role that never felt natural.",
      "When I finally received my diagnosis, it was not a label but a key. It unlocked understanding of why I see the world differently.",
      "My precision, which others found unusual, became my greatest professional asset. Numbers made sense when social rules did not.",
      "Data does not judge you for being thorough. It rewards it. I found a career where my natural way of thinking is exactly what is needed.",
    ],
    strengths: ["Detail orientation", "Systematic thinking", "Deep expertise"],
    tip: "A predictable routine and clear expectations from my team made all the difference. Do not be afraid to ask for what you need to do your best work.",
  },
  {
    name: "Jordan M.",
    type: "Dyslexia",
    role: "UX Designer",
    avatar: "JM",
    tagline: "Seeing what others miss",
    emojis: ["art palette", "eye", "light bulb", "star"],
    quote: "Dyslexia gave me a unique way of seeing the world visually. I turned what teachers called a weakness into a career in visual design.",
    storyParagraphs: [
      "Reading was always a battle, but I could see solutions in shapes and spaces that others missed entirely.",
      "My teachers focused on what I could not do. Pages of text were my enemy, but give me a visual puzzle and I would solve it in minutes.",
      "It took years to realize that my brain was wired for something different, not something less. That shift in perspective changed everything.",
      "UX design lets me solve problems visually, and my perspective as someone who has struggled with interfaces makes me better at making them accessible for everyone.",
    ],
    strengths: ["Visual thinking", "Spatial reasoning", "Empathy in design"],
    tip: "Text-to-speech tools and visual note-taking apps are my daily essentials. Your different perspective is your greatest design asset.",
  },
  {
    name: "Casey L.",
    type: "ADHD + Autism",
    role: "Entrepreneur",
    avatar: "CL",
    tagline: "Two systems, one vision",
    emojis: ["rocket", "puzzle piece", "fire", "trophy"],
    quote: "Running my own business lets me structure my day around my energy levels. Some days I work 14 hours in flow state, other days I need complete rest.",
    storyParagraphs: [
      "Having both ADHD and autism felt like living with two different operating systems. One craves novelty, the other craves routine.",
      "For a long time, I thought these forces would tear me apart. Traditional jobs never worked because no single structure fit both sides of my brain.",
      "Entrepreneurship was the answer because I could design my own rhythm. The intense focus periods fuel innovation, while my need for systems keeps the business organized.",
      "It is not always easy, but it is authentically mine. I stopped trying to fit into someone else's framework and built my own.",
    ],
    strengths: ["Innovation", "Intense focus periods", "Unique perspective"],
    tip: "I built my schedule around my chronotype and energy patterns, not a 9-to-5 model. Honor your natural rhythms.",
  },
  {
    name: "Riley T.",
    type: "Dyspraxia",
    role: "Content Writer",
    avatar: "RT",
    tagline: "Words became my wings",
    emojis: ["feather", "speech balloon", "dove", "rainbow"],
    quote: "Writing became my way of processing the world. Voice-to-text technology opened doors I never knew existed. Now I write full-time and love every word.",
    storyParagraphs: [
      "Coordination challenges made school frustrating. Handwriting was painful, sports were intimidating, and I always felt a step behind.",
      "But when I discovered voice-to-text software, a whole world opened up. My thoughts could finally flow without the barrier of physical writing.",
      "Words became my medium, and my experiences gave me stories worth telling. Each struggle I faced became material for helping others feel seen.",
      "Now I help others find their voice too. Assistive technology is not a crutch. It is a bridge to showing what you are capable of.",
    ],
    strengths: ["Verbal expression", "Storytelling", "Empathy"],
    tip: "Assistive technology is not a crutch. It is a bridge to showing what you are capable of. Find the tools that unlock your potential.",
  },
]

const types = ["All", "ADHD", "Autism", "Dyslexia", "ADHD + Autism", "Dyspraxia"]

// --- Sentence-highlighting TTS ---

function useSentenceTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(-1)
  const cancelledRef = useRef(false)

  const speak = useCallback((sentences: string[]) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return
    const synth = window.speechSynthesis
    synth.cancel()
    cancelledRef.current = false
    setIsSpeaking(true)

    let idx = 0
    function next() {
      if (cancelledRef.current || idx >= sentences.length) {
        setIsSpeaking(false)
        setActiveSentenceIdx(-1)
        return
      }
      setActiveSentenceIdx(idx)
      const utt = new SpeechSynthesisUtterance(sentences[idx])
      utt.rate = 0.85
      utt.pitch = 1
      utt.onend = () => {
        idx++
        next()
      }
      utt.onerror = () => {
        setIsSpeaking(false)
        setActiveSentenceIdx(-1)
      }
      synth.speak(utt)
    }
    next()
  }, [])

  const stop = useCallback(() => {
    cancelledRef.current = true
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
    setActiveSentenceIdx(-1)
  }, [])

  useEffect(() => {
    return () => {
      cancelledRef.current = true
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  return { isSpeaking, activeSentenceIdx, speak, stop }
}

// --- Storybook Mode ---

function StorybookView({ onExit }: { onExit: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const story = stories[currentIndex]
  const TypeIcon = typeIcons[story.type] || Leaf
  const { isSpeaking, activeSentenceIdx, speak, stop } = useSentenceTTS()

  const allSentences = [
    ...story.storyParagraphs,
    `Advice: ${story.tip}`,
  ]

  function handleTTS() {
    if (isSpeaking) {
      stop()
    } else {
      speak(allSentences)
    }
  }

  function goTo(idx: number) {
    stop()
    setCurrentIndex(idx)
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-foreground">Storybook Mode</span>
        </div>
        <Button variant="ghost" size="sm" onClick={onExit} className="gap-1.5">
          <X className="h-4 w-4" />
          Exit Storybook
        </Button>
      </div>

      {/* Main story card */}
      <div className="rounded-2xl border border-primary/20 bg-secondary/40 p-6 md:p-10">
        {/* Identity */}
        <div className="flex items-center gap-4 mb-6">
          <Avatar className="h-14 w-14 bg-primary/10">
            <AvatarFallback className="bg-primary/10 text-primary text-lg">{story.avatar}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-semibold text-foreground">{story.name}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <TypeIcon className="h-3.5 w-3.5 text-primary" />
              <span className="text-sm text-muted-foreground">{story.role}</span>
              <Badge variant="outline" className="text-xs">{story.type}</Badge>
            </div>
            <p className="text-sm text-primary/80 mt-1 italic">{story.tagline}</p>
          </div>
        </div>

        {/* Story paragraphs with sentence highlighting */}
        <div className="flex flex-col gap-5 mb-8">
          {story.storyParagraphs.map((para, i) => (
            <p
              key={i}
              className={cn(
                "text-base leading-relaxed transition-all duration-300",
                activeSentenceIdx === i
                  ? "text-foreground bg-primary/10 rounded-lg px-3 py-2 -mx-3"
                  : "text-foreground/80"
              )}
            >
              {para}
            </p>
          ))}
        </div>

        {/* Strengths */}
        <div className="flex flex-wrap gap-2 mb-6">
          {story.strengths.map(s => (
            <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
          ))}
        </div>

        {/* Advice block */}
        <div
          className={cn(
            "rounded-xl bg-card p-5 border border-border transition-all duration-300",
            activeSentenceIdx === story.storyParagraphs.length && "bg-primary/10 border-primary/30"
          )}
        >
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium text-foreground">Their Advice</p>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{story.tip}</p>
        </div>

        {/* Listen button */}
        <div className="mt-6 flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTTS}
            className={cn(
              "gap-1.5 text-xs",
              isSpeaking && "bg-primary/10 border-primary/30 text-primary"
            )}
            aria-label={isSpeaking ? "Stop reading" : "Listen to Story"}
          >
            {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{isSpeaking ? "Stop" : "Listen to Story"}</span>
          </Button>
          {isSpeaking && (
            <span className="text-xs text-muted-foreground animate-pulse">Reading aloud...</span>
          )}
        </div>
      </div>

      {/* Navigation + progress dots */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-2">
          {stories.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Go to story ${i + 1}`}
              className={cn(
                "h-2.5 w-2.5 rounded-full transition-all duration-200",
                i === currentIndex
                  ? "bg-primary scale-125"
                  : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
            />
          ))}
        </div>
        <div className="flex items-center justify-between w-full">
          <Button
            variant="outline"
            size="sm"
            disabled={currentIndex === 0}
            onClick={() => goTo(currentIndex - 1)}
            className="gap-1.5"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            {currentIndex + 1} of {stories.length}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentIndex === stories.length - 1}
            onClick={() => goTo(currentIndex + 1)}
            className="gap-1.5"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// --- Card Grid View ---

export function StoriesTab() {
  const [filter, setFilter] = useState("All")
  const [storybookMode, setStorybookMode] = useState(false)
  const { adaptiveMode, stressLevel } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  if (storybookMode) {
    return <StorybookView onExit={() => setStorybookMode(false)} />
  }

  const filtered = filter === "All" ? stories : stories.filter(s => s.type === filter)

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Success Stories</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStorybookMode(true)}
            className="gap-1.5"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Read as Storybook
          </Button>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Real experiences from neurodivergent individuals who found their path.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        {types.map(type => (
          <Button
            key={type}
            size="sm"
            variant={filter === type ? "default" : "outline"}
            onClick={() => setFilter(type)}
            className="text-xs"
          >
            {type}
          </Button>
        ))}
      </div>

      <div className={cn("grid gap-4", !isStressed && "md:grid-cols-2")}>
        {filtered.map((story) => {
          const TypeIcon = typeIcons[story.type] || Leaf
          return (
            <Card key={story.name} className="border-border/60 transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 bg-primary/10">
                    <AvatarFallback className="bg-primary/10 text-primary text-sm">{story.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-sm">{story.name}</CardTitle>
                    <div className="flex items-center gap-2">
                      <TypeIcon className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{story.role}</span>
                      <Badge variant="outline" className="text-xs">{story.type}</Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <p className="text-xs text-primary/80 italic">{story.tagline}</p>
                <div className="flex gap-2">
                  <Quote className="h-4 w-4 shrink-0 text-primary/40 mt-0.5" />
                  <p className="text-sm text-muted-foreground leading-relaxed italic">
                    {story.quote}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {story.strengths.map(s => (
                    <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                  ))}
                </div>
                <div className="rounded-lg bg-calm/50 p-3">
                  <p className="text-xs font-medium text-calm-foreground">Top Tip</p>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-1">{story.tip}</p>
                </div>
                <VoiceControls
                  textToRead={`${story.quote}. Tip: ${story.tip}`}
                  showTTS
                  ttsLabel="Listen"
                />
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
