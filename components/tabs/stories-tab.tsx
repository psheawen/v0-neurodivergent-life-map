"use client"

import { useState } from "react"
import { Quote, Filter, Volume2, VolumeX, BookOpen, X, ChevronLeft, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useBiosensor } from "@/lib/biosensor-engine"
import { useTextToSpeech } from "@/hooks/use-voice"
import { cn } from "@/lib/utils"

const stories = [
  {
    name: "Alex R.",
    type: "ADHD",
    role: "Software Developer",
    avatar: "AR",
    emoji: "lightning",
    quote: "I always thought my brain was broken. Then I learned that hyperfocus is actually a superpower in coding. The key was finding the right environment and building systems that work with my brain.",
    fullStory: "Growing up, I struggled in school. Not because I could not learn, but because the way I learn is different.\n\nTeachers told me I was distracted. My parents worried. I worried too.\n\nThen I discovered coding. Something clicked. I could sit for hours, completely absorbed, building things from nothing.\n\nI learned that what others called a weakness was actually my greatest strength. Hyperfocus is not a bug. It is a feature.\n\nToday, I build software that helps people. My advice? Find what lights up your brain. Then build your life around it.\n\nYou are not broken. You are wired differently. And that is your power.",
    strengths: ["Hyperfocus", "Creative problem-solving", "Pattern recognition"],
    tip: "I use body-doubling sessions and time-boxing. Noise-cancelling headphones changed my life.",
  },
  {
    name: "Sam K.",
    type: "Autism",
    role: "Data Analyst",
    avatar: "SK",
    emoji: "seedling",
    quote: "My attention to detail and systematic thinking are exactly what data analysis needs. I found my niche by leaning into what others called 'being too precise.'",
    fullStory: "For years, people told me I was too rigid. Too precise. Too focused on details that did not matter.\n\nBut details always mattered to me. Patterns spoke to me in ways that words sometimes did not.\n\nWhen I found data analysis, everything made sense. My precision was not a flaw. It was exactly what this field needed.\n\nI built routines that work for me. A predictable morning. Clear expectations at work. A quiet space to think.\n\nThe world is not always designed for minds like ours. But we can design our corner of it.\n\nStart small. One routine. One accommodation. One step at a time.",
    strengths: ["Detail orientation", "Systematic thinking", "Deep expertise"],
    tip: "A predictable routine and clear expectations from my team made all the difference.",
  },
  {
    name: "Jordan M.",
    type: "Dyslexia",
    role: "UX Designer",
    avatar: "JM",
    emoji: "rainbow",
    quote: "Dyslexia gave me a unique way of seeing the world visually. I turned what teachers called a weakness into a career in visual design.",
    fullStory: "Reading was hard. Writing was harder. School made me feel small.\n\nBut I could always see things differently. Spatial puzzles, visual patterns, the way colors and shapes fit together.\n\nA kind art teacher noticed. She said my brain sees the world in pictures, not words. And that is beautiful.\n\nI studied design. I struggled with written assignments but thrived in visual projects.\n\nNow I design digital experiences. I use text-to-speech for research and visual note-taking for ideas.\n\nAssistive technology is not a crutch. It is a bridge to showing what you are truly capable of.\n\nYour different way of seeing is your gift.",
    strengths: ["Visual thinking", "Spatial reasoning", "Empathy in design"],
    tip: "Text-to-speech tools and visual note-taking apps are my daily essentials.",
  },
  {
    name: "Casey L.",
    type: "ADHD + Autism",
    role: "Entrepreneur",
    avatar: "CL",
    emoji: "sparkles",
    quote: "Running my own business lets me structure my day around my energy levels. Some days I work 14 hours in flow state, other days I need complete rest.",
    fullStory: "I never fit the mould. Too energetic for some settings. Too quiet for others. Too intense. Too distant.\n\nDouble diagnosis felt overwhelming at first. ADHD and Autism? How do those even work together?\n\nBut understanding myself changed everything. I learned why some days I could move mountains and other days I needed the world to stop.\n\nI started my own business. Not because it is easy. But because I could build a life around my brain.\n\nI work when my energy peaks. I rest without guilt. I built a team that understands.\n\nYour unique wiring is not a limitation. It is the blueprint for a life only you can build.",
    strengths: ["Innovation", "Intense focus periods", "Unique perspective"],
    tip: "I built my schedule around my chronotype and energy patterns, not a 9-to-5 model.",
  },
  {
    name: "Riley T.",
    type: "Dyspraxia",
    role: "Content Writer",
    avatar: "RT",
    emoji: "book",
    quote: "Writing became my way of processing the world. Voice-to-text technology opened doors I never knew existed. Now I write full-time.",
    fullStory: "My hands did not always cooperate with my thoughts. Writing by hand was slow and painful.\n\nBut my mind was full of stories. Ideas. Observations about the world that I needed to share.\n\nVoice-to-text technology was a revelation. I could speak my thoughts and watch them appear on screen.\n\nSuddenly, the barrier between my mind and the page disappeared.\n\nI write articles, stories, and content for companies now. My words reach thousands of people.\n\nThe lesson I learned? There is always more than one way to do something. Find the way that works for your body and mind.\n\nYour voice matters. However you choose to share it.",
    strengths: ["Verbal expression", "Storytelling", "Empathy"],
    tip: "Assistive technology is not a crutch. It is a bridge to showing what you are capable of.",
  },
]

const types = ["All", "ADHD", "Autism", "Dyslexia", "ADHD + Autism", "Dyspraxia"]

function StoryBookView({
  story,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}: {
  story: typeof stories[0]
  onClose: () => void
  onPrev: () => void
  onNext: () => void
  hasPrev: boolean
  hasNext: boolean
}) {
  const { speak, stop, isSpeaking } = useTextToSpeech()
  const paragraphs = story.fullStory.split("\n\n")

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm p-4">
      <div className="relative flex w-full max-w-2xl flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-xl max-h-[90vh] overflow-y-auto sm:p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 bg-primary/10">
              <AvatarFallback className="bg-primary/10 text-primary text-sm">{story.avatar}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-foreground">{story.name}</h3>
              <p className="text-xs text-muted-foreground">{story.role} -- {story.type}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => isSpeaking ? stop() : speak(story.fullStory.replace(/\n\n/g, ". "))}
              className="gap-1.5"
              aria-label={isSpeaking ? "Stop reading" : "Listen to story"}
            >
              {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {isSpeaking ? "Stop" : "Listen"}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => { stop(); onClose() }} aria-label="Close storybook">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {paragraphs.map((p, i) => (
            <p key={i} className="text-base text-foreground leading-relaxed">
              {p}
            </p>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2">
          {story.strengths.map(s => (
            <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
          ))}
        </div>

        <div className="rounded-lg bg-calm/50 p-4">
          <p className="text-xs font-medium text-calm-foreground mb-1">Top Tip</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{story.tip}</p>
        </div>

        <div className="flex items-center justify-between pt-2">
          <Button variant="outline" size="sm" disabled={!hasPrev} onClick={() => { stop(); onPrev() }} className="gap-1.5">
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={!hasNext} onClick={() => { stop(); onNext() }} className="gap-1.5">
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

export function StoriesTab() {
  const [filter, setFilter] = useState("All")
  const [storybookIndex, setStorybookIndex] = useState<number | null>(null)
  const { adaptiveMode, stressLevel } = useBiosensor()
  const { speak, stop, isSpeaking } = useTextToSpeech()
  const isStressed = adaptiveMode && stressLevel === "high"

  const filtered = filter === "All" ? stories : stories.filter(s => s.type === filter)
  const storybookStory = storybookIndex !== null ? filtered[storybookIndex] : null

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">Success Stories</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Real experiences from neurodivergent individuals who found their path. Click &quot;Read as Story&quot; for a calm, focused reading experience.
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
        {filtered.map((story, index) => (
          <Card key={story.name} className="border-border/60 transition-shadow hover:shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 bg-primary/10">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">{story.avatar}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-sm">{story.name}</CardTitle>
                  <div className="flex items-center gap-2">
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
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setStorybookIndex(index)}
                  className="gap-1.5 flex-1"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Read as Story
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => isSpeaking ? stop() : speak(story.quote)}
                  className="gap-1.5"
                  aria-label={isSpeaking ? "Stop reading" : "Listen to quote"}
                >
                  {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {storybookStory && storybookIndex !== null && (
        <StoryBookView
          story={storybookStory}
          onClose={() => { setStorybookIndex(null); stop() }}
          onPrev={() => setStorybookIndex(Math.max(0, storybookIndex - 1))}
          onNext={() => setStorybookIndex(Math.min(filtered.length - 1, storybookIndex + 1))}
          hasPrev={storybookIndex > 0}
          hasNext={storybookIndex < filtered.length - 1}
        />
      )}
    </div>
  )
}
