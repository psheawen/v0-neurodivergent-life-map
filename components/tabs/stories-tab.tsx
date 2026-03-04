"use client"

import { useState } from "react"
import { Quote, Filter } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

const stories = [
  {
    name: "Alex R.",
    type: "ADHD",
    role: "Software Developer",
    avatar: "AR",
    quote: "I always thought my brain was broken. Then I learned that hyperfocus is actually a superpower in coding. The key was finding the right environment and building systems that work with my brain.",
    strengths: ["Hyperfocus", "Creative problem-solving", "Pattern recognition"],
    tip: "I use body-doubling sessions and time-boxing. Noise-cancelling headphones changed my life.",
  },
  {
    name: "Sam K.",
    type: "Autism",
    role: "Data Analyst",
    avatar: "SK",
    quote: "My attention to detail and systematic thinking are exactly what data analysis needs. I found my niche by leaning into what others called 'being too precise.'",
    strengths: ["Detail orientation", "Systematic thinking", "Deep expertise"],
    tip: "A predictable routine and clear expectations from my team made all the difference.",
  },
  {
    name: "Jordan M.",
    type: "Dyslexia",
    role: "UX Designer",
    avatar: "JM",
    quote: "Dyslexia gave me a unique way of seeing the world visually. I turned what teachers called a weakness into a career in visual design.",
    strengths: ["Visual thinking", "Spatial reasoning", "Empathy in design"],
    tip: "Text-to-speech tools and visual note-taking apps are my daily essentials.",
  },
  {
    name: "Casey L.",
    type: "ADHD + Autism",
    role: "Entrepreneur",
    avatar: "CL",
    quote: "Running my own business lets me structure my day around my energy levels. Some days I work 14 hours in flow state, other days I need complete rest.",
    strengths: ["Innovation", "Intense focus periods", "Unique perspective"],
    tip: "I built my schedule around my chronotype and energy patterns, not a 9-to-5 model.",
  },
  {
    name: "Riley T.",
    type: "Dyspraxia",
    role: "Content Writer",
    avatar: "RT",
    quote: "Writing became my way of processing the world. Voice-to-text technology opened doors I never knew existed. Now I write full-time.",
    strengths: ["Verbal expression", "Storytelling", "Empathy"],
    tip: "Assistive technology is not a crutch -- it is a bridge to showing what you are capable of.",
  },
]

const types = ["All", "ADHD", "Autism", "Dyslexia", "ADHD + Autism", "Dyspraxia"]

export function StoriesTab() {
  const [filter, setFilter] = useState("All")
  const { adaptiveMode, stressLevel } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  const filtered = filter === "All" ? stories : stories.filter(s => s.type === filter)

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">Success Stories</h2>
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
        {filtered.map((story) => (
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
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
