"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Activity, Wifi, WifiOff, Battery, Signal, Brain, Heart, Focus, TrendingUp, TrendingDown, Minus, Zap, AlertTriangle, RotateCcw, ChevronDown, ChevronUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"

// --- Types ---

interface LiveDataPoint {
  time: string
  heartRate: number
  stress: number
  focus: number
}

// --- Gauge Component ---

function GaugeCard({
  label,
  value,
  max,
  icon: Icon,
  color,
  unit,
}: {
  label: string
  value: number
  max: number
  icon: typeof Heart
  color: string
  unit: string
}) {
  const percentage = Math.round((value / max) * 100)
  return (
    <Card className="border-border/60">
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", color)}>
              <Icon className="h-4 w-4" />
            </div>
            <span className="text-sm font-medium text-foreground">{label}</span>
          </div>
          <span className="text-lg font-bold text-foreground">
            {value}
            <span className="text-xs font-normal text-muted-foreground ml-0.5">{unit}</span>
          </span>
        </div>
        <Progress value={percentage} className="h-2" />
      </CardContent>
    </Card>
  )
}

// --- Insight generator ---

function generateInsights(data: LiveDataPoint[]) {
  if (data.length < 2) return []
  const latest = data[data.length - 1]
  const prev = data[Math.max(0, data.length - 4)]
  const insights: { text: string; trend: "up" | "down" | "stable"; severity: "info" | "warning" | "success" }[] = []

  // Heart rate insights
  const hrDiff = latest.heartRate - prev.heartRate
  if (Math.abs(hrDiff) < 5) {
    insights.push({ text: "Heart rate remains stable.", trend: "stable", severity: "success" })
  } else if (hrDiff > 10) {
    insights.push({ text: "Heart rate is rising. Consider taking a brief pause.", trend: "up", severity: "warning" })
  } else if (hrDiff < -10) {
    insights.push({ text: "Heart rate is calming down. Good recovery.", trend: "down", severity: "success" })
  }

  // Stress insights
  if (latest.stress > 70) {
    insights.push({ text: "Your stress levels are elevated. A breathing exercise may help.", trend: "up", severity: "warning" })
  } else if (latest.stress < 30) {
    insights.push({ text: "Stress levels are low. Great state for focused work.", trend: "down", severity: "success" })
  } else {
    insights.push({ text: "Stress levels are within a moderate range.", trend: "stable", severity: "info" })
  }

  // Focus insights
  const focusDiff = latest.focus - prev.focus
  if (focusDiff > 10) {
    insights.push({ text: "Focus levels are improving. Keep up the momentum.", trend: "up", severity: "success" })
  } else if (focusDiff < -10) {
    insights.push({ text: "Focus is declining. A short break could help restore attention.", trend: "down", severity: "warning" })
  } else if (latest.focus > 70) {
    insights.push({ text: "Strong focus detected. Ideal conditions for deep work.", trend: "stable", severity: "success" })
  }

  return insights
}

// --- Main component ---

export function BiosensorTab() {
  const {
    demoMode,
    deviceStatus,
    battery,
    signalStrength,
    cognitiveState,
    stressLevel,
    dopamine,
    cortisol,
    connectDevice,
    disconnectDevice,
    triggerStressSpike,
    triggerDopamineDrop,
    triggerEmotionalOverload,
    resetToStable,
  } = useBiosensor()

  const [liveData, setLiveData] = useState<LiveDataPoint[]>([])
  const [frozen, setFrozen] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [showSimControls, setShowSimControls] = useState(false)

  // Generate realistic biosensor values from dopamine/cortisol
  const deriveValues = useCallback(() => {
    // Heart rate: base 72, affected by cortisol (stress raises HR)
    const hr = Math.round(72 + (cortisol - 30) * 0.5 + (Math.random() - 0.5) * 6)
    const heartRate = Math.max(58, Math.min(115, hr))

    // Stress: directly from cortisol, rescaled
    const stress = Math.max(0, Math.min(100, Math.round(cortisol + (Math.random() - 0.5) * 5)))

    // Focus: inversely related to cortisol, positively related to dopamine
    const rawFocus = dopamine * 0.7 + (100 - cortisol) * 0.3 + (Math.random() - 0.5) * 8
    const focus = Math.max(0, Math.min(100, Math.round(rawFocus)))

    return { heartRate, stress, focus }
  }, [dopamine, cortisol])

  // Start/stop data stream based on connection status
  useEffect(() => {
    if (deviceStatus === "connected" && !frozen) {
      // Generate initial data points
      if (liveData.length === 0) {
        const initial: LiveDataPoint[] = []
        for (let i = 5; i >= 1; i--) {
          const t = new Date(Date.now() - i * 2500)
          initial.push({
            time: t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
            heartRate: Math.round(68 + Math.random() * 12),
            stress: Math.round(25 + Math.random() * 20),
            focus: Math.round(55 + Math.random() * 25),
          })
        }
        setLiveData(initial)
      }

      intervalRef.current = setInterval(() => {
        const values = deriveValues()
        const now = new Date()
        setLiveData(prev => {
          const next = [
            ...prev,
            {
              time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
              ...values,
            },
          ]
          return next.slice(-30) // keep last 30 points (~75 seconds)
        })
      }, 2500)

      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
      }
    } else if (deviceStatus !== "connected") {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceStatus, frozen, deriveValues])

  // On disconnect, freeze charts
  useEffect(() => {
    if (deviceStatus === "disconnected") {
      setFrozen(true)
    }
    if (deviceStatus === "connected") {
      setFrozen(false)
    }
  }, [deviceStatus])

  const latestData = liveData.length > 0 ? liveData[liveData.length - 1] : null
  const insights = generateInsights(liveData)

  const stateColors: Record<string, string> = {
    "stable-focus": "bg-success/20 text-success",
    "stress-rising": "bg-warning/20 text-[#c4963a]",
    "attention-decline": "bg-warning/20 text-[#c4963a]",
    "emotional-overload": "bg-danger/20 text-danger",
  }
  const stateLabels: Record<string, string> = {
    "stable-focus": "Stable Focus",
    "stress-rising": "Stress Rising",
    "attention-decline": "Attention Decline",
    "emotional-overload": "Emotional Overload",
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Biosensor Analytics</h2>
          {deviceStatus === "connected" && (
            <Badge className={cn("text-xs font-medium", stateColors[cognitiveState])}>
              {stateLabels[cognitiveState]}
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Monitor simulated biosensor data with real-time visualization and adaptive insights.
        </p>
      </div>

      {/* Connection Card */}
      <Card className={cn(
        "border-border/60 transition-all duration-300",
        deviceStatus === "connected" && "border-success/30",
        deviceStatus === "connecting" && "border-warning/30"
      )}>
        <CardContent className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                "relative flex h-10 w-10 items-center justify-center rounded-xl",
                deviceStatus === "connected"
                  ? "bg-success/10"
                  : deviceStatus === "connecting"
                    ? "bg-warning/10"
                    : "bg-muted"
              )}>
                {deviceStatus === "connected" ? (
                  <Wifi className="h-5 w-5 text-success" />
                ) : deviceStatus === "connecting" ? (
                  <Wifi className="h-5 w-5 text-[#c4963a] animate-pulse" />
                ) : (
                  <WifiOff className="h-5 w-5 text-muted-foreground" />
                )}
                {deviceStatus === "connected" && (
                  <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-success border-2 border-card animate-pulse" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {deviceStatus === "connected"
                    ? "Device Connected"
                    : deviceStatus === "connecting"
                      ? "Connecting..."
                      : "No Device Connected"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {deviceStatus === "connected"
                    ? "Simulated biosensor streaming live data"
                    : deviceStatus === "connecting"
                      ? "Establishing connection to simulated device"
                      : "Connect to start receiving biosensor data"}
                </p>
              </div>
            </div>
            {deviceStatus === "connected" ? (
              <Button variant="outline" size="sm" onClick={disconnectDevice} className="gap-1.5 text-xs">
                <WifiOff className="h-3.5 w-3.5" />
                Disconnect
              </Button>
            ) : deviceStatus === "connecting" ? (
              <Button variant="outline" size="sm" disabled className="gap-1.5 text-xs">
                <Wifi className="h-3.5 w-3.5 animate-pulse" />
                Connecting...
              </Button>
            ) : (
              <Button size="sm" onClick={connectDevice} className="gap-1.5 text-xs">
                <Wifi className="h-3.5 w-3.5" />
                Connect Device
              </Button>
            )}
          </div>

          {/* Device status bar */}
          {deviceStatus === "connected" && (
            <div className="flex items-center gap-4 pt-2 border-t border-border/40">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Battery className="h-3.5 w-3.5" />
                <span>{Math.round(battery)}%</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Signal className="h-3.5 w-3.5" />
                <span>{Math.round(signalStrength)}%</span>
              </div>
              {demoMode && (
                <Badge variant="outline" className="text-xs text-primary border-primary/30">
                  Demo Mode
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Only show dashboard when connected or frozen with data */}
      {(deviceStatus === "connected" || (frozen && liveData.length > 0)) && (
        <>
          {/* Live Gauges */}
          {latestData && (
            <div className="grid gap-4 md:grid-cols-3">
              <GaugeCard
                label="Heart Rate"
                value={latestData.heartRate}
                max={130}
                icon={Heart}
                color="bg-chart-2/10 text-chart-2"
                unit="bpm"
              />
              <GaugeCard
                label="Stress Level"
                value={latestData.stress}
                max={100}
                icon={Zap}
                color="bg-warning/10 text-[#c4963a]"
                unit="%"
              />
              <GaugeCard
                label="Focus Level"
                value={latestData.focus}
                max={100}
                icon={Brain}
                color="bg-primary/10 text-primary"
                unit="%"
              />
            </div>
          )}

          {frozen && deviceStatus === "disconnected" && (
            <Card className="border-muted bg-muted/30">
              <CardContent className="flex items-center gap-3 py-3">
                <WifiOff className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Device disconnected. Charts frozen at last known state.</p>
              </CardContent>
            </Card>
          )}

          {/* Heart Rate Line Chart */}
          <Card className="border-border/60">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Heart className="h-4 w-4 text-chart-2" />
                  Heart Rate Over Time
                </CardTitle>
                {!frozen && (
                  <span className="text-xs text-muted-foreground animate-pulse">Live</span>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 10 }}
                      className="fill-muted-foreground"
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      domain={[55, 120]}
                      tick={{ fontSize: 10 }}
                      className="fill-muted-foreground"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "var(--foreground)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="heartRate"
                      stroke="var(--chart-2)"
                      strokeWidth={2}
                      dot={false}
                      name="Heart Rate (bpm)"
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Stress + Focus Bar Charts */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-border/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Zap className="h-4 w-4 text-[#c4963a]" />
                  Stress Level
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={liveData.slice(-10)} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis
                        dataKey="time"
                        tick={{ fontSize: 9 }}
                        className="fill-muted-foreground"
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 10 }}
                        className="fill-muted-foreground"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                          color: "var(--foreground)",
                        }}
                      />
                      <Bar dataKey="stress" name="Stress %" isAnimationActive={false} radius={[4, 4, 0, 0]}>
                        {liveData.slice(-10).map((entry, index) => (
                          <Cell
                            key={index}
                            fill={entry.stress > 70 ? "var(--danger)" : entry.stress > 45 ? "var(--warning)" : "var(--success)"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Brain className="h-4 w-4 text-primary" />
                  Focus Level
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={liveData.slice(-10)} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis
                        dataKey="time"
                        tick={{ fontSize: 9 }}
                        className="fill-muted-foreground"
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 10 }}
                        className="fill-muted-foreground"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                          color: "var(--foreground)",
                        }}
                      />
                      <Bar dataKey="focus" name="Focus %" isAnimationActive={false} radius={[4, 4, 0, 0]}>
                        {liveData.slice(-10).map((entry, index) => (
                          <Cell
                            key={index}
                            fill={entry.focus > 70 ? "var(--success)" : entry.focus > 40 ? "var(--chart-4)" : "var(--danger)"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Dynamic Insights */}
          {insights.length > 0 && (
            <Card className="border-border/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Data Interpretation
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 pt-0">
                {insights.map((insight, i) => {
                  const TrendIcon = insight.trend === "up" ? TrendingUp : insight.trend === "down" ? TrendingDown : Minus
                  const severityColors = {
                    success: "bg-success/10 text-success border-success/20",
                    warning: "bg-warning/10 text-[#c4963a] border-warning/20",
                    info: "bg-primary/10 text-primary border-primary/20",
                  }
                  return (
                    <div
                      key={i}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border p-3 transition-all duration-200",
                        severityColors[insight.severity]
                      )}
                    >
                      <TrendIcon className="h-4 w-4 shrink-0" />
                      <p className="text-sm">{insight.text}</p>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          )}

          {/* Simulation Controls */}
          {demoMode && deviceStatus === "connected" && (
            <Card className="border-primary/20">
              <CardHeader
                className="cursor-pointer pb-2"
                onClick={() => setShowSimControls(v => !v)}
              >
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-primary flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    Simulation Controls
                  </CardTitle>
                  {showSimControls ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </CardHeader>
              {showSimControls && (
                <CardContent className="flex flex-wrap gap-2 pt-0">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-xs border-danger/30 text-danger hover:bg-danger/10"
                    onClick={triggerStressSpike}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Stress Spike
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-xs border-warning/30 text-[#c4963a] hover:bg-warning/10"
                    onClick={triggerDopamineDrop}
                  >
                    <TrendingDown className="h-3.5 w-3.5" />
                    Dopamine Drop
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-xs border-danger/30 text-danger hover:bg-danger/10"
                    onClick={triggerEmotionalOverload}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Emotional Overload
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-xs border-success/30 text-success hover:bg-success/10"
                    onClick={resetToStable}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Stable
                  </Button>
                </CardContent>
              )}
            </Card>
          )}
        </>
      )}

      {/* Empty state when no data and disconnected */}
      {deviceStatus === "disconnected" && liveData.length === 0 && (
        <Card className="border-dashed border-border/60">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <Activity className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-medium text-foreground">No Data Yet</h3>
              <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
                Connect a simulated biosensor device to start receiving real-time heart rate, stress, and focus data with live charts and adaptive insights.
              </p>
            </div>
            <Button onClick={connectDevice} className="gap-2 mt-2">
              <Wifi className="h-4 w-4" />
              Connect Device
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
