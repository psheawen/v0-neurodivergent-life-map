"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

export interface AssessmentResult {
  profile: string
  strengths: string[]
  areasToGrow: string[]
  suggestedActions: string[]
}

interface AssessmentState {
  autismCompleted: boolean
  adhdCompleted: boolean
  autismResult: AssessmentResult | null
  adhdResult: AssessmentResult | null
  bothCompleted: boolean
  completedPhases: Record<string, string[]>
  setAutismResult: (result: AssessmentResult) => void
  setAdhdResult: (result: AssessmentResult) => void
  resetAssessment: (type: "autism" | "adhd") => void
  completePhase: (pathwayId: string, phaseId: string) => void
  isPhaseCompleted: (pathwayId: string, phaseId: string) => boolean
  isPhaseUnlocked: (pathwayId: string, phaseId: string, phases: string[]) => boolean
}

const AssessmentContext = createContext<AssessmentState | null>(null)

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const [autismResult, setAutismResultState] = useState<AssessmentResult | null>(null)
  const [adhdResult, setAdhdResultState] = useState<AssessmentResult | null>(null)
  const [completedPhases, setCompletedPhases] = useState<Record<string, string[]>>({})

  const autismCompleted = autismResult !== null
  const adhdCompleted = adhdResult !== null
  const bothCompleted = autismCompleted && adhdCompleted

  const setAutismResult = useCallback((result: AssessmentResult) => {
    setAutismResultState(result)
  }, [])

  const setAdhdResult = useCallback((result: AssessmentResult) => {
    setAdhdResultState(result)
  }, [])

  const resetAssessment = useCallback((type: "autism" | "adhd") => {
    if (type === "autism") setAutismResultState(null)
    else setAdhdResultState(null)
  }, [])

  const completePhase = useCallback((pathwayId: string, phaseId: string) => {
    setCompletedPhases(prev => {
      const existing = prev[pathwayId] || []
      if (existing.includes(phaseId)) return prev
      return { ...prev, [pathwayId]: [...existing, phaseId] }
    })
  }, [])

  const isPhaseCompleted = useCallback((pathwayId: string, phaseId: string) => {
    return (completedPhases[pathwayId] || []).includes(phaseId)
  }, [completedPhases])

  const isPhaseUnlocked = useCallback((pathwayId: string, phaseId: string, phases: string[]) => {
    const idx = phases.indexOf(phaseId)
    if (idx === 0) return true
    const prevPhaseId = phases[idx - 1]
    return (completedPhases[pathwayId] || []).includes(prevPhaseId)
  }, [completedPhases])

  return (
    <AssessmentContext value={{
      autismCompleted,
      adhdCompleted,
      autismResult,
      adhdResult,
      bothCompleted,
      completedPhases,
      setAutismResult,
      setAdhdResult,
      resetAssessment,
      completePhase,
      isPhaseCompleted,
      isPhaseUnlocked,
    }}>
      {children}
    </AssessmentContext>
  )
}

export function useAssessment() {
  const ctx = useContext(AssessmentContext)
  if (!ctx) throw new Error("useAssessment must be used within AssessmentProvider")
  return ctx
}
