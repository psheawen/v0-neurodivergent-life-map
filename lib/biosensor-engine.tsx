"use client"

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react"

export type CognitiveState = "stable-focus" | "stress-rising" | "attention-decline" | "emotional-overload"
export type StressLevel = "low" | "moderate" | "high"
export type EngagementLevel = "high" | "medium" | "low"
export type DeviceStatus = "disconnected" | "connecting" | "connected"

export interface BioDataPoint {
  time: number
  dopamine: number
  cortisol: number
}

export interface BehavioralMetrics {
  clickFrequency: number
  idleTime: number
  taskSwitching: number
  engagementLevel: EngagementLevel
  focusStability: number
}

export interface MedicationEntry {
  name: string
  intakeTime: string
  expectedDuration: number
  notes: string
}

export interface AssessmentResult {
  type: "autism" | "adhd"
  score: number
  category: "low" | "moderate" | "high"
  strengths: string[]
  areasToGrow: string[]
  suggestedActions: string[]
}

export interface BiosensorState {
  demoMode: boolean
  deviceStatus: DeviceStatus
  battery: number
  signalStrength: number
  cognitiveState: CognitiveState
  stressLevel: StressLevel
  dopamine: number
  cortisol: number
  bioHistory: BioDataPoint[]
  behavioralMetrics: BehavioralMetrics
  medications: MedicationEntry[]
  consentEnabled: boolean
  adaptiveMode: boolean
  showBreathingExercise: boolean
  showMedicationAdvisory: boolean
  optimalFocusHours: number[]
  assessmentCompleted: boolean
  assessmentResults: AssessmentResult[]
  pathwayProgress: Record<string, number>
  // Actions
  toggleDemoMode: () => void
  connectDevice: () => void
  disconnectDevice: () => void
  triggerStressSpike: () => void
  triggerDopamineDrop: () => void
  triggerEmotionalOverload: () => void
  resetToStable: () => void
  setConsentEnabled: (v: boolean) => void
  setAdaptiveMode: (v: boolean) => void
  addMedication: (med: MedicationEntry) => void
  removeMedication: (index: number) => void
  dismissBreathingExercise: () => void
  dismissMedicationAdvisory: () => void
  recordClick: () => void
  recordTaskSwitch: () => void
  completeAssessment: (results: AssessmentResult[]) => void
  resetAssessment: () => void
  advancePathwayPhase: (pathwayId: string) => void
}

const BiosensorContext = createContext<BiosensorState | null>(null)

export function useBiosensor() {
  const ctx = useContext(BiosensorContext)
  if (!ctx) throw new Error("useBiosensor must be used within BiosensorProvider")
  return ctx
}

function computeCognitiveState(dopamine: number, cortisol: number): CognitiveState {
  if (cortisol > 80 && (dopamine < 40 || Math.abs(dopamine - 50) > 25)) return "emotional-overload"
  if (cortisol > 60) return "stress-rising"
  if (dopamine < 35) return "attention-decline"
  return "stable-focus"
}

function computeStressLevel(cortisol: number): StressLevel {
  if (cortisol > 70) return "high"
  if (cortisol > 45) return "moderate"
  return "low"
}

function computeEngagement(clickFreq: number, idle: number, taskSwitch: number): EngagementLevel {
  const score = clickFreq * 0.4 - idle * 0.3 - taskSwitch * 0.3
  if (score > 5) return "high"
  if (score > 0) return "medium"
  return "low"
}

export function BiosensorProvider({ children }: { children: React.ReactNode }) {
  const [demoMode, setDemoMode] = useState(false)
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>("disconnected")
  const [battery, setBattery] = useState(87)
  const [signalStrength, setSignalStrength] = useState(92)
  const [dopamine, setDopamine] = useState(65)
  const [cortisol, setCortisol] = useState(30)
  const [bioHistory, setBioHistory] = useState<BioDataPoint[]>([])
  const [medications, setMedications] = useState<MedicationEntry[]>([])
  const [consentEnabled, setConsentEnabled] = useState(true)
  const [adaptiveMode, setAdaptiveMode] = useState(true)
  const [showBreathingExercise, setShowBreathingExercise] = useState(false)
  const [showMedicationAdvisory, setShowMedicationAdvisory] = useState(false)
  const [assessmentCompleted, setAssessmentCompleted] = useState(false)
  const [assessmentResults, setAssessmentResults] = useState<AssessmentResult[]>([])
  const [pathwayProgress, setPathwayProgress] = useState<Record<string, number>>({ education: 0, strength: 0, scholarship: 0 })
  const [clickCount, setClickCount] = useState(0)
  const [taskSwitchCount, setTaskSwitchCount] = useState(0)
  const [idleSeconds, setIdleSeconds] = useState(0)
  const lastActivityRef = useRef(Date.now())
  const tickRef = useRef(0)
  const overrideRef = useRef<{ dopamine?: number; cortisol?: number } | null>(null)

  const cognitiveState = computeCognitiveState(dopamine, cortisol)
  const stressLevel = computeStressLevel(cortisol)
  const engagementLevel = computeEngagement(clickCount, idleSeconds, taskSwitchCount)

  // Simulate live data when demo mode + connected
  useEffect(() => {
    if (!demoMode || deviceStatus !== "connected") return

    const interval = setInterval(() => {
      tickRef.current += 1
      const t = tickRef.current

      setDopamine(prev => {
        const override = overrideRef.current?.dopamine
        if (override !== undefined) {
          overrideRef.current = { ...overrideRef.current, dopamine: undefined }
          return override
        }
        const drift = Math.sin(t * 0.1) * 3 + (Math.random() - 0.5) * 4
        return Math.max(10, Math.min(95, prev + drift))
      })

      setCortisol(prev => {
        const override = overrideRef.current?.cortisol
        if (override !== undefined) {
          overrideRef.current = { ...overrideRef.current, cortisol: undefined }
          return override
        }
        const drift = Math.cos(t * 0.08) * 2 + (Math.random() - 0.5) * 3
        return Math.max(10, Math.min(95, prev + drift))
      })

      setBattery(prev => Math.max(0, prev - 0.02))
      setSignalStrength(prev => {
        const drift = (Math.random() - 0.5) * 3
        return Math.max(60, Math.min(100, prev + drift))
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [demoMode, deviceStatus])

  // Record bio history
  useEffect(() => {
    if (!demoMode || deviceStatus !== "connected") return
    setBioHistory(prev => {
      const next = [...prev, { time: Date.now(), dopamine, cortisol }]
      return next.slice(-60) // keep last 60 points (~3 minutes)
    })
  }, [dopamine, cortisol, demoMode, deviceStatus])

  // Idle tracking
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now()
      const idle = (now - lastActivityRef.current) / 1000
      setIdleSeconds(Math.round(idle))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  // Emotional overload triggers breathing exercise
  useEffect(() => {
    if (cognitiveState === "emotional-overload" && adaptiveMode) {
      setShowBreathingExercise(true)
    }
  }, [cognitiveState, adaptiveMode])

  // Medication wear-off simulation
  useEffect(() => {
    if (dopamine < 35 && medications.length > 0 && adaptiveMode) {
      setShowMedicationAdvisory(true)
    }
  }, [dopamine, medications.length, adaptiveMode])

  const toggleDemoMode = useCallback(() => setDemoMode(d => !d), [])

  const connectDevice = useCallback(() => {
    setDeviceStatus("connecting")
    setTimeout(() => {
      setDeviceStatus("connected")
      setDemoMode(true)
    }, 2000)
  }, [])

  const disconnectDevice = useCallback(() => {
    setDeviceStatus("disconnected")
    setDemoMode(false)
  }, [])

  const triggerStressSpike = useCallback(() => {
    overrideRef.current = { cortisol: 85 }
    setCortisol(85)
  }, [])

  const triggerDopamineDrop = useCallback(() => {
    overrideRef.current = { dopamine: 20 }
    setDopamine(20)
  }, [])

  const triggerEmotionalOverload = useCallback(() => {
    overrideRef.current = { dopamine: 25, cortisol: 90 }
    setDopamine(25)
    setCortisol(90)
  }, [])

  const resetToStable = useCallback(() => {
    overrideRef.current = { dopamine: 65, cortisol: 30 }
    setDopamine(65)
    setCortisol(30)
    setShowBreathingExercise(false)
    setShowMedicationAdvisory(false)
  }, [])

  const addMedication = useCallback((med: MedicationEntry) => {
    setMedications(prev => [...prev, med])
  }, [])

  const removeMedication = useCallback((index: number) => {
    setMedications(prev => prev.filter((_, i) => i !== index))
  }, [])

  const recordClick = useCallback(() => {
    lastActivityRef.current = Date.now()
    setClickCount(c => c + 1)
    setTimeout(() => setClickCount(c => Math.max(0, c - 1)), 10000)
  }, [])

  const recordTaskSwitch = useCallback(() => {
    lastActivityRef.current = Date.now()
    setTaskSwitchCount(c => c + 1)
    setTimeout(() => setTaskSwitchCount(c => Math.max(0, c - 1)), 15000)
  }, [])

  const completeAssessment = useCallback((results: AssessmentResult[]) => {
    setAssessmentResults(results)
    setAssessmentCompleted(true)
  }, [])

  const resetAssessment = useCallback(() => {
    setAssessmentResults([])
    setAssessmentCompleted(false)
  }, [])

  const advancePathwayPhase = useCallback((pathwayId: string) => {
    setPathwayProgress(prev => ({ ...prev, [pathwayId]: (prev[pathwayId] || 0) + 1 }))
  }, [])

  const optimalFocusHours = [9, 10, 11, 14, 15]

  return (
    <BiosensorContext.Provider value={{
      demoMode, deviceStatus, battery, signalStrength,
      cognitiveState, stressLevel, dopamine, cortisol, bioHistory,
      behavioralMetrics: {
        clickFrequency: clickCount,
        idleTime: idleSeconds,
        taskSwitching: taskSwitchCount,
        engagementLevel,
        focusStability: cognitiveState === "stable-focus" ? 85 : cognitiveState === "stress-rising" ? 55 : 30,
      },
      medications, consentEnabled, adaptiveMode,
      showBreathingExercise, showMedicationAdvisory,
      optimalFocusHours,
      assessmentCompleted, assessmentResults, pathwayProgress,
      toggleDemoMode, connectDevice, disconnectDevice,
      triggerStressSpike, triggerDopamineDrop, triggerEmotionalOverload, resetToStable,
      setConsentEnabled, setAdaptiveMode,
      addMedication, removeMedication,
      dismissBreathingExercise: () => setShowBreathingExercise(false),
      dismissMedicationAdvisory: () => setShowMedicationAdvisory(false),
      recordClick, recordTaskSwitch,
      completeAssessment, resetAssessment, advancePathwayPhase,
    }}>
      {children}
    </BiosensorContext.Provider>
  )
}
