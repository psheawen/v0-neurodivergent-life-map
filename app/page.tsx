"use client"

import { Home, ClipboardList, Map, BookOpen, Compass, Lock, CheckCircle2 } from "lucide-react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { NavHeader } from "@/components/nav-header"
import { DemoControls } from "@/components/demo-controls"
import { BreathingExercise } from "@/components/breathing-exercise"
import { MedicationAdvisory } from "@/components/medication-advisory"
import { EthicsBanner } from "@/components/ethics-banner"
import { TakeABreak } from "@/components/take-a-break"
import { WelcomeTab } from "@/components/tabs/welcome-tab"
import { AssessmentTab } from "@/components/tabs/assessment-tab"
import { LifeMapTab } from "@/components/tabs/life-map-tab"
import { StoriesTab } from "@/components/tabs/stories-tab"
import { PathwaysTab } from "@/components/tabs/pathways-tab"
import { useBiosensor } from "@/lib/biosensor-engine"
import { useAssessment } from "@/lib/assessment-context"
import { cn } from "@/lib/utils"

const tabs = [
  { value: "welcome", label: "Welcome", icon: Home },
  { value: "assessment", label: "Assessment", icon: ClipboardList },
  { value: "life-map", label: "Life Map", icon: Map },
  { value: "stories", label: "Stories", icon: BookOpen },
  { value: "pathways", label: "Pathways", icon: Compass },
]

export default function HomePage() {
  const { adaptiveMode, stressLevel, recordClick, recordTaskSwitch } = useBiosensor()
  const { autismCompleted, adhdCompleted, bothCompleted } = useAssessment()
  const isStressed = adaptiveMode && stressLevel === "high"
  const assessmentProgress = (autismCompleted ? 1 : 0) + (adhdCompleted ? 1 : 0)

  return (
    <div className={cn(
      "min-h-screen bg-background transition-all duration-500",
      isStressed && "bg-calm"
    )}>
      <EthicsBanner />
      <NavHeader />

      <main className={cn(
        "mx-auto max-w-4xl px-4 py-8",
        isStressed && "max-w-2xl py-12"
      )}>
        <Tabs
          defaultValue="welcome"
          onValueChange={() => {
            recordClick()
            recordTaskSwitch()
          }}
        >
          <TabsList className={cn(
            "mb-6 w-full flex-wrap h-auto gap-1 bg-muted/50 p-1",
            isStressed && "gap-2 p-2"
          )}>
            {tabs.map(tab => {
              const Icon = tab.icon
              if (isStressed && (tab.value === "stories" || tab.value === "pathways")) {
                return null
              }
              const showLock = tab.value === "life-map" && !bothCompleted
              const showCheck = (tab.value === "assessment" && bothCompleted) ||
                (tab.value === "life-map" && bothCompleted)
              const showProgress = tab.value === "assessment" && assessmentProgress > 0 && !bothCompleted
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={cn(
                    "gap-1.5 text-xs sm:text-sm relative",
                    isStressed && "text-sm px-4 py-2"
                  )}
                >
                  {showLock ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : showCheck ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">{tab.label}</span>
                  {showProgress && (
                    <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-[10px] font-medium text-primary">
                      {assessmentProgress}
                    </span>
                  )}
                </TabsTrigger>
              )
            })}
          </TabsList>

          <TabsContent value="welcome"><WelcomeTab /></TabsContent>
          <TabsContent value="assessment"><AssessmentTab /></TabsContent>
          <TabsContent value="life-map"><LifeMapTab /></TabsContent>
          <TabsContent value="stories"><StoriesTab /></TabsContent>
          <TabsContent value="pathways"><PathwaysTab /></TabsContent>
        </Tabs>
      </main>

      <TakeABreak />
      <BreathingExercise />
      <MedicationAdvisory />
      <DemoControls />
    </div>
  )
}
