"use client"

import { useState } from "react"
import { Quote, Filter, BookOpen, ChevronLeft, ChevronRight, X, Lightbulb, Heart, Leaf, Star, Sparkles } from "lucide-react"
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

const stories = [
  {
    name: "Alex R.",
    type: "ADHD",
    role: "Software Developer",
    avatar: "AR",
    quote: "I always thought my brain was broken. Then I learned that hyperfocus is actually a superpower in coding. The key was finding the right environment and building systems that work with my brain, not against it.",
    expandedStory: "Growing up, I was told I was lazy and unfocused. Teachers said I had so much potential if I would just try harder. What they did not see was how hard I was already trying. When I discovered programming, everything changed. My ability to hyperfocus meant I could solve complex problems for hours. The challenge was building structure around my strengths. Now, with the right tools and understanding, I thrive in ways I never imagined.",
    strengths: ["Hyperfocus", "Creative problem-solving", "Pattern recognition"],
    tip: "I use body-doubling sessions and time-boxing. Noise-cancelling headphones changed my life. Start with one small system that works for you, then build from there.",
  },
  {
    name: "Sam K.",
    type: "Autism",
    role: "Data Analyst",
    avatar: "SK",
    quote: "My attention to detail and systematic thinking are exactly what data analysis needs. I found my niche by leaning into what others called being too precise.",
    expandedStory: "For years, I masked my differences to fit in. It was exhausting. When I finally received my diagnosis, it was not a label but a key. It unlocked understanding of why I see the world differently. My precision, which others found unusual, became my greatest professional asset. Data does not judge you for being thorough. It rewards it.",
    strengths: ["Detail orientation", "Systematic thinking", "Deep expertise"],
    tip: "A predictable routine and clear expectations from my team made all the difference. Do not be afraid to ask for what you need to do your best work.",
  },
  {
    name: "Jordan M.",
    type: "Dyslexia",
    role: "UX Designer",
    avatar: "JM",
    quote: "Dyslexia gave me a unique way of seeing the world visually. I turned what teachers called a weakness into a career in visual design.",
    expandedStory: "Reading was always a battle, but I could see solutions in shapes and spaces that others missed. My teachers focused on what I could not do. It took years to realize that my brain was wired for something different, not something less. UX design lets me solve problems visually, and my perspective as someone who has struggled with interfaces makes me better at making them accessible for everyone.",
    strengths: ["Visual thinking", "Spatial reasoning", "Empathy in design"],
    tip: "Text-to-speech tools and visual note-taking apps are my daily essentials. Your different perspective is your greatest design asset.",
  },
  {
    name: "Casey L.",
    type: "ADHD + Autism",
    role: "Entrepreneur",
    avatar: "CL",
    quote: "Running my own business lets me structure my day around my energy levels. Some days I work 14 hours in flow state, other days I need complete rest.",
    expandedStory: "Having both ADHD and autism felt like living with two different operating systems. One craves novelty, the other craves routine. Entrepreneurship was the answer because I could design my own rhythm. The intense focus periods fuel innovation, while my need for systems keeps the business organized. It is not always easy, but it is authentically mine.",
    strengths: ["Innovation", "Intense focus periods", "Unique perspective"],
    tip: "I built my schedule around my chronotype and energy patterns, not a 9-to-5 model. Honor your natural rhythms.",
  },
  {
    name: "Riley T.",
    type: "Dyspraxia",
    role: "Content Writer",
    avatar: "RT",
    quote: "Writing became my way of processing the world. Voice-to-text technology opened doors I never knew existed. Now I write full-time and love every word.",
    expandedStory: "Coordination challenges made school frustrating. Handwriting was painful, sports were intimidating. But when I discovered voice-to-text software, a whole world opened up. My thoughts could finally flow without the barrier of physical writing. Words became my medium, and my experiences gave me stories worth telling. Now I help others find their voice too.",
    strengths: ["Verbal expression", "Storytelling", "Empathy"],
    tip: "Assistive technology is not a crutch. It is a bridge to showing what you are capable of. Find the tools that unlock your potential.",
  },
]

const types = ["All", "ADHD", "Autism", "Dyslexia", "ADHD + Autism", "Dyspraxia"]

// --- Storybook Mode ---

function StorybookView({ onExit }: { onExit: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const story = stories[currentIndex]
  const TypeIcon = typeIcons[story.type] || Leaf

  const fullText = `${story.expandedStory} Tip: ${story.tip}`

  return (
    <div className="flex flex-col gap-6">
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

      <Card className="border-primary/20 bg-calm/20">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 bg-primary/10">
              <AvatarFallback className="bg-primary/10 text-primary">{story.avatar}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">{story.name}</CardTitle>
              <div className="flex items-center gap-2 mt-0.5">
                <TypeIcon className="h-3.5 w-3.5 text-primary" />
                <span className="text-sm text-muted-foreground">{story.role}</span>
                <Badge variant="outline" className="text-xs">{story.type}</Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <p className="text-base text-foreground leading-relaxed">
            {story.expandedStory}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {story.strengths.map(s => (
              <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
            ))}
          </div>

          <div className="rounded-lg bg-card p-4 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium text-foreground">Their Advice</p>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{story.tip}</p>
          </div>

          <VoiceControls
            textToRead={fullText}
            showTTS
            ttsLabel="Listen to Story"
          />
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex(i => i - 1)}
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
          onClick={() => setCurrentIndex(i => i + 1)}
          className="gap-1.5"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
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
