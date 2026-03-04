"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

export interface AssessmentResult {
  category: "few" | "some" | "many"
  label: string
  score: number
  totalQuestions: number
  strengths: string[]
  areasToGrow: string[]
  suggestedActions: string[]
}

interface AppProgressState {
  assessmentCompleted: boolean
  autismResult: AssessmentResult | null
  adhdResult: AssessmentResult | null
  completeAutismAssessment: (result: AssessmentResult) => void
  completeAdhdAssessment: (result: AssessmentResult) => void
  resetAssessment: (type: "autism" | "adhd") => void
  pathwayProgress: Record<string, number>
  completePhase: (pathwayId: string, phaseIndex: number) => void
}

const AppProgressContext = createContext<AppProgressState | null>(null)

export function AppProgressProvider({ children }: { children: ReactNode }) {
  const [autismResult, setAutismResult] = useState<AssessmentResult | null>(null)
  const [adhdResult, setAdhdResult] = useState<AssessmentResult | null>(null)
  const [pathwayProgress, setPathwayProgress] = useState<Record<string, number>>({})

  const assessmentCompleted = autismResult !== null || adhdResult !== null

  const completeAutismAssessment = useCallback((result: AssessmentResult) => {
    setAutismResult(result)
  }, [])

  const completeAdhdAssessment = useCallback((result: AssessmentResult) => {
    setAdhdResult(result)
  }, [])

  const resetAssessment = useCallback((type: "autism" | "adhd") => {
    if (type === "autism") setAutismResult(null)
    else setAdhdResult(null)
  }, [])

  const completePhase = useCallback((pathwayId: string, phaseIndex: number) => {
    setPathwayProgress(prev => {
      const current = prev[pathwayId] ?? -1
      if (phaseIndex > current) {
        return { ...prev, [pathwayId]: phaseIndex }
      }
      return prev
    })
  }, [])

  return (
    <AppProgressContext.Provider
      value={{
        assessmentCompleted,
        autismResult,
        adhdResult,
        completeAutismAssessment,
        completeAdhdAssessment,
        resetAssessment,
        pathwayProgress,
        completePhase,
      }}
    >
      {children}
    </AppProgressContext.Provider>
  )
}

export function useAppProgress() {
  const ctx = useContext(AppProgressContext)
  if (!ctx) throw new Error("useAppProgress must be used within AppProgressProvider")
  return ctx
}
