"use client"

import { useState } from "react"
import { Briefcase, Code, Palette, BarChart, PenTool, Lightbulb, ArrowRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

const pathways = [
  {
    icon: Code,
    title: "Technology & Development",
    match: ["Hyperfocus", "Pattern recognition", "Logical thinking"],
    roles: ["Software Developer", "Data Engineer", "QA Analyst", "DevOps Engineer"],
    tips: [
      "Many tech roles allow remote and flexible work",
      "Pair programming can serve as body-doubling",
      "Open-source contributions build portfolios without formal interviews",
    ],
    accommodations: ["Noise-cancelling headphones", "Flexible hours", "Written communication preference"],
  },
  {
    icon: Palette,
    title: "Creative & Design",
    match: ["Visual thinking", "Creative problem-solving", "Divergent thinking"],
    roles: ["UX/UI Designer", "Graphic Designer", "Animator", "Creative Director"],
    tips: [
      "Build a portfolio that showcases your unique perspective",
      "Freelancing offers schedule flexibility",
      "Design tools have excellent accessibility features",
    ],
    accommodations: ["Sensory-friendly workspace", "Flexible deadlines for creative work", "Visual project management"],
  },
  {
    icon: BarChart,
    title: "Data & Analysis",
    match: ["Detail orientation", "Systematic thinking", "Deep focus"],
    roles: ["Data Analyst", "Research Scientist", "Actuary", "Business Intelligence"],
    tips: [
      "Structured and predictable work aligns well with many neurodivergent profiles",
      "High demand means strong negotiating position for accommodations",
      "Many positions offer hybrid/remote options",
    ],
    accommodations: ["Clear deliverables", "Quiet workspace", "Minimal interruptions"],
  },
  {
    icon: PenTool,
    title: "Writing & Communication",
    match: ["Verbal expression", "Empathy", "Storytelling"],
    roles: ["Content Writer", "Technical Writer", "Copywriter", "Editor"],
    tips: [
      "Voice-to-text tools can bridge written communication challenges",
      "Asynchronous work is the norm in writing careers",
      "Personal experiences fuel authentic content",
    ],
    accommodations: ["Async communication", "Self-paced deadlines", "Assistive writing tools"],
  },
  {
    icon: Lightbulb,
    title: "Entrepreneurship",
    match: ["Innovation", "Risk tolerance", "Intense focus periods"],
    roles: ["Startup Founder", "Freelancer", "Consultant", "Small Business Owner"],
    tips: [
      "Build your own schedule around energy levels",
      "Leverage hyperfocus for deep product development",
      "Build a team that complements your executive function gaps",
    ],
    accommodations: ["Self-designed environment", "Energy-based scheduling", "Delegation of challenging tasks"],
  },
]

export function PathwaysTab() {
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  const { adaptiveMode, stressLevel, recordClick } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  const selected = pathways.find(p => p.title === selectedPath)

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">Career Pathways</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Explore careers aligned with neurodivergent strengths. Each path includes roles, tips, and workplace accommodations.
        </p>
      </div>

      <div className={cn("grid gap-4", !isStressed && "md:grid-cols-2 lg:grid-cols-3")}>
        {pathways.map((pathway) => {
          const Icon = pathway.icon
          const isActive = selectedPath === pathway.title
          return (
            <Card
              key={pathway.title}
              className={cn(
                "cursor-pointer border-border/60 transition-all hover:shadow-md",
                isActive && "border-primary/40 ring-1 ring-primary/20"
              )}
              onClick={() => {
                recordClick()
                setSelectedPath(isActive ? null : pathway.title)
              }}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-sm">{pathway.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {pathway.match.map(m => (
                    <Badge key={m} variant="secondary" className="text-xs">{m}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {selected && (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-base">{selected.title} - Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Suggested Roles</h4>
              <div className="flex flex-wrap gap-2">
                {selected.roles.map(role => (
                  <Badge key={role} className="bg-primary/10 text-primary border-0">{role}</Badge>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Tips for Success</h4>
              <ul className="flex flex-col gap-2">
                {selected.tips.map(tip => (
                  <li key={tip} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-primary mt-0.5" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Workplace Accommodations</h4>
              <div className="flex flex-wrap gap-2">
                {selected.accommodations.map(a => (
                  <Badge key={a} variant="outline" className="text-xs">{a}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
