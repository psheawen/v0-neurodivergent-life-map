"use client"

import { X, Pill } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useBiosensor } from "@/lib/biosensor-engine"

export function MedicationAdvisory() {
  const { showMedicationAdvisory, dismissMedicationAdvisory, adaptiveMode } = useBiosensor()

  if (!showMedicationAdvisory || !adaptiveMode) return null

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-background/60 backdrop-blur-sm">
      <Card className="mx-4 max-w-md border-warning/40 shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Pill className="h-5 w-5 text-warning" />
              <CardTitle className="text-base">Focus Pattern Noticed</CardTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={dismissMedicationAdvisory} aria-label="Dismiss">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            It appears your focus may be declining. This could align with your medication schedule.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Would you like to log how you feel? Consider reviewing this pattern with your doctor.
          </p>
          <div className="rounded-lg border border-warning/30 bg-warning/10 p-3">
            <p className="text-xs leading-relaxed text-muted-foreground">
              This platform provides advisory insights only and does not offer medical advice. Always consult with a healthcare professional.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={dismissMedicationAdvisory}>
              Dismiss
            </Button>
            <Button size="sm" onClick={dismissMedicationAdvisory}>
              Log How I Feel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
