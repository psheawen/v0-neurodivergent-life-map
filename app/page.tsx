"use client"

import { Home, ClipboardList, Map, BookOpen, Compass, Activity } from "lucide-react"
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
import { BiosensorTab } from "@/components/tabs/biosensor-tab"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

const tabs = [
  { value: "welcome", label: "Welcome", icon: Home },
  { value: "assessment", label: "Assessment", icon: ClipboardList },
  { value: "life-map", label: "Life Map", icon: Map },
  { value: "stories", label: "Stories", icon: BookOpen },
  { value: "pathways", label: "Pathways", icon: Compass },
  { value: "biosensor", label: "Biosensor", icon: Activity },
]

export default function HomePage() {
  const { adaptiveMode, stressLevel, recordClick, recordTaskSwitch } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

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
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={cn(
                    "gap-1.5 text-xs sm:text-sm",
                    isStressed && "text-sm px-4 py-2"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </TabsTrigger>
              )
            })}
          </TabsList>

          <TabsContent value="welcome"><WelcomeTab /></TabsContent>
          <TabsContent value="assessment"><AssessmentTab /></TabsContent>
          <TabsContent value="life-map"><LifeMapTab /></TabsContent>
          <TabsContent value="stories"><StoriesTab /></TabsContent>
          <TabsContent value="pathways"><PathwaysTab /></TabsContent>
          <TabsContent value="biosensor"><BiosensorTab /></TabsContent>
        </Tabs>
      </main>

      <TakeABreak />
      <BreathingExercise />
      <MedicationAdvisory />
      <DemoControls />
    </div>
  )
}
