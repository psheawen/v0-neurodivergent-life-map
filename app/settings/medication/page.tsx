"use client"

import { useState } from "react"
import { Pill, Plus, Trash2, AlertTriangle, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { NavHeader } from "@/components/nav-header"
import { DemoControls } from "@/components/demo-controls"
import { BreathingExercise } from "@/components/breathing-exercise"
import { MedicationAdvisory } from "@/components/medication-advisory"
import { EthicsBanner } from "@/components/ethics-banner"
import { TakeABreak } from "@/components/take-a-break"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

export default function MedicationPage() {
  const {
    medications, addMedication, removeMedication,
    adaptiveMode, setAdaptiveMode, stressLevel,
  } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  const [name, setName] = useState("")
  const [intakeTime, setIntakeTime] = useState("")
  const [duration, setDuration] = useState("")
  const [notes, setNotes] = useState("")

  const handleAdd = () => {
    if (!name || !intakeTime) return
    addMedication({
      name,
      intakeTime,
      expectedDuration: Number(duration) || 4,
      notes,
    })
    setName("")
    setIntakeTime("")
    setDuration("")
    setNotes("")
  }

  return (
    <div className={cn("min-h-screen bg-background transition-all duration-500", isStressed && "bg-calm")}>
      <EthicsBanner />
      <NavHeader />

      <main className={cn("mx-auto max-w-3xl px-4 py-8", isStressed && "max-w-xl py-12")}>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-foreground">Medication Advisory</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Track your medication schedule and receive simulated advisory insights.
            </p>
          </div>

          {/* Disclaimer Banner */}
          <Card className="border-warning/40 bg-warning/5">
            <CardContent className="flex items-start gap-3 py-4">
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#c4963a] mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">Medical Disclaimer</p>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                  This platform provides advisory insights only and does not offer medical advice. 
                  All medication tracking is for personal awareness. Always consult with your healthcare 
                  professional regarding medication changes or concerns.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Adaptive Mode Toggle */}
          <Card>
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex flex-col gap-0.5">
                <Label className="text-sm font-medium">Adaptive Mode</Label>
                <p className="text-xs text-muted-foreground">Enable UI adaptations based on cognitive state</p>
              </div>
              <Switch checked={adaptiveMode} onCheckedChange={setAdaptiveMode} />
            </CardContent>
          </Card>

          {/* Add Medication Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Add Medication</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="med-name" className="text-xs">Medication Name</Label>
                  <Input
                    id="med-name"
                    placeholder="e.g., Adderall, Ritalin"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="med-time" className="text-xs">Intake Time</Label>
                  <Input
                    id="med-time"
                    type="time"
                    value={intakeTime}
                    onChange={(e) => setIntakeTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="med-duration" className="text-xs">Expected Duration (hours)</Label>
                <Input
                  id="med-duration"
                  type="number"
                  min="1"
                  max="24"
                  placeholder="4"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="med-notes" className="text-xs">Symptom Notes</Label>
                <Textarea
                  id="med-notes"
                  placeholder="How do you typically feel before/during/after this medication?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
              <Button onClick={handleAdd} disabled={!name || !intakeTime} className="gap-2 self-start">
                <Plus className="h-4 w-4" />
                Add Medication
              </Button>
            </CardContent>
          </Card>

          {/* Medication List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Your Medications ({medications.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {medications.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-6">
                  <Pill className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No medications added yet.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {medications.map((med, index) => (
                    <div key={index} className="flex items-start justify-between rounded-lg border border-border p-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <Pill className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium text-foreground">{med.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="text-xs gap-1">
                            <Clock className="h-3 w-3" />
                            {med.intakeTime}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{med.expectedDuration}h duration</span>
                        </div>
                        {med.notes && (
                          <p className="text-xs text-muted-foreground leading-relaxed mt-1">{med.notes}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-danger/60 hover:text-danger"
                        onClick={() => removeMedication(index)}
                        aria-label={`Remove ${med.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Simulated Advisory Info */}
          <Card className="border-primary/20 bg-calm/30">
            <CardContent className="py-4">
              <h3 className="text-sm font-medium text-foreground mb-2">How Advisory Works</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                When demo mode is active and dopamine levels drop near expected medication wear-off times, 
                the system will show a gentle advisory popup suggesting you log how you feel and review 
                the pattern with your doctor. This is a prototype simulation only.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <TakeABreak />
      <BreathingExercise />
      <MedicationAdvisory />
      <DemoControls />
    </div>
  )
}
