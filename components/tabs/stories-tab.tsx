"use client"

import { useState } from "react"
import {
  Quote,
  Filter,
  BookOpen,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useBiosensor } from "@/lib/biosensor-engine"
import { useVoice } from "@/hooks/use-voice"
import { cn } from "@/lib/utils"

const stories = [
  {
    name: "Alex R.",
    type: "ADHD",
    role: "Software Developer",
    avatar: "AR",
    quote: "I always thought my brain was broken. Then I learned that hyperfocus is actually a superpower in coding. The key was finding the right environment and building systems that work with my brain.",
    fullStory:
      "For years, I struggled in school. Teachers said I was not applying myself. Homework would take me hours because I could not stop getting distracted. Then I discovered programming, and something clicked.\n\nWhen I code, my hyperfocus kicks in. I can build entire systems in a single session. The challenge was everything else: remembering meetings, doing admin work, keeping my workspace tidy.\n\nI now use body-doubling sessions with my coworker. We sit on a video call and work on separate things, but the presence of someone else keeps me grounded. I also use noise-cancelling headphones and a strict timer system.\n\nThe biggest lesson? My brain is not broken. It is just wired for depth, not breadth. And in software development, depth is exactly what you need.",
    strengths: ["Hyperfocus", "Creative problem-solving", "Pattern recognition"],
    tip: "I use body-doubling sessions and time-boxing. Noise-cancelling headphones changed my life.",
  },
  {
    name: "Sam K.",
    type: "Autism",
    role: "Data Analyst",
    avatar: "SK",
    quote: "My attention to detail and systematic thinking are exactly what data analysis needs. I found my niche by leaning into what others called being too precise.",
    fullStory:
      "Growing up, I was always the odd one out. I noticed things nobody else did: the pattern in the carpet, the slight change in someone's tone, the number that did not add up. People called me too fussy or too precise.\n\nIn data analysis, those same traits are valued. My manager calls me the human debugger because I catch errors that entire teams miss. I thrive with clear expectations, written instructions, and a predictable routine.\n\nThe hardest part was learning to advocate for my needs at work. I now have a standing agreement with my team: important information goes in writing, I get 24 hours to process big changes, and my workspace stays mine.\n\nTo anyone reading this: the things that make you different are often the things that make you exceptional at the right job.",
    strengths: ["Detail orientation", "Systematic thinking", "Deep expertise"],
    tip: "A predictable routine and clear expectations from my team made all the difference.",
  },
  {
    name: "Jordan M.",
    type: "Dyslexia",
    role: "UX Designer",
    avatar: "JM",
    quote: "Dyslexia gave me a unique way of seeing the world visually. I turned what teachers called a weakness into a career in visual design.",
    fullStory:
      "Reading was always hard. Words would swim on the page, and spelling tests were my worst nightmare. But I could draw anything, build anything, and see connections between shapes and spaces that others missed.\n\nWhen I discovered UX design, I realised that my visual brain was actually an advantage. I think in pictures, not words. I can sketch a user flow in minutes and spot usability issues just by looking at a layout.\n\nI use text-to-speech for reading documentation and visual note-taking apps for everything. My design process is mostly drawing on my tablet before I ever open a design tool.\n\nDyslexia did not limit my career. It shaped it into something I love.",
    strengths: ["Visual thinking", "Spatial reasoning", "Empathy in design"],
    tip: "Text-to-speech tools and visual note-taking apps are my daily essentials.",
  },
  {
    name: "Casey L.",
    type: "ADHD + Autism",
    role: "Entrepreneur",
    avatar: "CL",
    quote: "Running my own business lets me structure my day around my energy levels. Some days I work 14 hours in flow state, other days I need complete rest.",
    fullStory:
      "Being both autistic and having ADHD meant I never fit neatly into one box. I need routine like my autism craves, but my ADHD brain constantly wants novelty. Traditional jobs never worked for me.\n\nStarting my own business was terrifying but liberating. I designed my workday around my energy patterns. Deep-focus mornings for creative work. Administrative tasks batched into Tuesday afternoons. Complete rest days when I need them, no guilt.\n\nI built systems that serve both sides of my brain: a rigid project management structure (autism-friendly) with the freedom to switch between projects when inspiration strikes (ADHD-friendly).\n\nThe key was stopping the fight between my two neurotypes and learning to let them collaborate.",
    strengths: ["Innovation", "Intense focus periods", "Unique perspective"],
    tip: "I built my schedule around my chronotype and energy patterns, not a 9-to-5 model.",
  },
  {
    name: "Riley T.",
    type: "Dyspraxia",
    role: "Content Writer",
    avatar: "RT",
    quote: "Writing became my way of processing the world. Voice-to-text technology opened doors I never knew existed. Now I write full-time.",
    fullStory:
      "Dyspraxia affects my coordination, including handwriting. For years, the physical act of writing was so exhausting that people assumed I was not smart. Typing was better, but still slow.\n\nThen I discovered voice-to-text technology. Suddenly, the barrier between my thoughts and the page disappeared. I could speak my ideas and watch them appear on screen. It was like magic.\n\nNow I write content for technology companies, ironically enough. My process is entirely voice-first: I dictate drafts, use AI tools for editing, and only touch the keyboard for final formatting.\n\nAssistive technology is not a crutch. It is a bridge between your ability and the world's way of measuring it. Once I crossed that bridge, I found a career I love on the other side.",
    strengths: ["Verbal expression", "Storytelling", "Empathy"],
    tip: "Assistive technology is not a crutch -- it is a bridge to showing what you are capable of.",
  },
]

const types = ["All", "ADHD", "Autism", "Dyslexia", "ADHD + Autism", "Dyspraxia"]

/* ───── Storybook Mode ───── */

function StorybookView({
  storyIndex,
  filteredStories,
  onClose,
  onPrev,
  onNext,
}: {
  storyIndex: number
  filteredStories: typeof stories
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}) {
  const story = filteredStories[storyIndex]
  const { speaking, supported, speakText, stopSpeaking } = useVoice()

  if (!story) return null

  const paragraphs = story.fullStory.split("\n\n")

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm">
      <div className="relative mx-auto flex h-full max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-lg sm:h-auto sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 bg-primary/10">
              <AvatarFallback className="bg-primary/10 text-primary text-sm">{story.avatar}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold text-foreground">{story.name}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{story.role}</span>
                <Badge variant="outline" className="text-xs">{story.type}</Badge>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {supported.tts && (
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={() => speaking ? stopSpeaking() : speakText(story.fullStory)}
                aria-label={speaking ? "Stop reading" : "Listen to story"}
              >
                {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {speaking ? "Stop" : "Listen"}
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => { stopSpeaking(); onClose() }} aria-label="Close storybook">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Story content */}
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="mx-auto max-w-lg">
            {paragraphs.map((p, i) => (
              <p key={i} className="mb-6 text-base leading-relaxed text-foreground last:mb-0">
                {p}
              </p>
            ))}

            {/* Strengths */}
            <div className="mt-8 flex flex-wrap gap-1.5">
              {story.strengths.map(s => (
                <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
              ))}
            </div>

            {/* Tip */}
            <div className="mt-4 rounded-lg bg-calm/50 p-4">
              <p className="text-xs font-medium text-calm-foreground">Top Tip</p>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{story.tip}</p>
            </div>
          </div>
        </div>

        {/* Navigation footer */}
        <div className="flex items-center justify-between border-t border-border px-6 py-4">
          <Button
            variant="outline"
            size="sm"
            disabled={storyIndex === 0}
            onClick={onPrev}
            className="gap-1.5"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            {storyIndex + 1} / {filteredStories.length}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={storyIndex === filteredStories.length - 1}
            onClick={onNext}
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

/* ───── Main component ───── */

export function StoriesTab() {
  const [filter, setFilter] = useState("All")
  const [storybookIndex, setStorybookIndex] = useState<number | null>(null)
  const { adaptiveMode, stressLevel } = useBiosensor()
  const { speaking, supported, speakText, stopSpeaking } = useVoice()
  const isStressed = adaptiveMode && stressLevel === "high"

  const filtered = filter === "All" ? stories : stories.filter(s => s.type === filter)

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">Success Stories</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Real experiences from neurodivergent individuals who found their path. Read as cards or open the storybook for a calm, focused reading experience.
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
        {filtered.map((story, idx) => (
          <Card key={story.name} className="border-border/60 transition-shadow hover:shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 bg-primary/10">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">{story.avatar}</AvatarFallback>
                </Avatar>
                <div>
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

              {/* Action buttons */}
              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs"
                  onClick={() => setStorybookIndex(idx)}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Read Full Story
                </Button>
                {supported.tts && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={() => speaking ? stopSpeaking() : speakText(story.quote + ". " + story.tip)}
                    aria-label={speaking ? "Stop reading" : "Listen to story summary"}
                  >
                    {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    {speaking ? "Stop" : "Listen"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Storybook overlay */}
      {storybookIndex !== null && (
        <StorybookView
          storyIndex={storybookIndex}
          filteredStories={filtered}
          onClose={() => { stopSpeaking(); setStorybookIndex(null) }}
          onPrev={() => setStorybookIndex(i => Math.max(0, (i ?? 0) - 1))}
          onNext={() => setStorybookIndex(i => Math.min(filtered.length - 1, (i ?? 0) + 1))}
        />
      )}
    </div>
  )
}
