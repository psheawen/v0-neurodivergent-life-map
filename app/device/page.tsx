"use client"

import { Wifi, WifiOff, Battery, Signal, RefreshCw, Power, ToggleLeft, ToggleRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { NavHeader } from "@/components/nav-header"
import { DemoControls } from "@/components/demo-controls"
import { BreathingExercise } from "@/components/breathing-exercise"
import { MedicationAdvisory } from "@/components/medication-advisory"
import { EthicsBanner } from "@/components/ethics-banner"
import { TakeABreak } from "@/components/take-a-break"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

function DeviceStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    disconnected: { label: "Disconnected", className: "bg-muted text-muted-foreground" },
    connecting: { label: "Connecting...", className: "bg-warning/20 text-[#c4963a] animate-pulse" },
    connected: { label: "Connected", className: "bg-success/20 text-success" },
  }
  const c = config[status]
  return <Badge className={cn("text-xs", c.className)}>{c.label}</Badge>
}

export default function DevicePage() {
  const {
    demoMode, toggleDemoMode, deviceStatus, connectDevice, disconnectDevice,
    battery, signalStrength, dopamine, cortisol, consentEnabled, setConsentEnabled,
    adaptiveMode, stressLevel,
  } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  return (
    <div className={cn("min-h-screen bg-background transition-all duration-500", isStressed && "bg-calm")}>
      <EthicsBanner />
      <NavHeader />

      <main className={cn("mx-auto max-w-3xl px-4 py-8", isStressed && "max-w-xl py-12")}>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-foreground">Device Connection</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Connect your biosensor device or enable demo mode to simulate live physiological data.
            </p>
          </div>

          {/* Consent Card */}
          <Card className="border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Consent & Privacy</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <Label htmlFor="consent" className="text-sm font-medium">Enable Biosensor Simulation</Label>
                  <p className="text-xs text-muted-foreground">Allow the platform to process simulated physiological data</p>
                </div>
                <Switch
                  id="consent"
                  checked={consentEnabled}
                  onCheckedChange={setConsentEnabled}
                />
              </div>
              <div className="rounded-lg bg-calm/50 p-3">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  All data is simulated and processed locally. No real biosensor hardware is connected. This is a prototype demonstration.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Demo Mode Toggle */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Demo Mode (Simulated Biosensor)</CardTitle>
                <Switch
                  checked={demoMode}
                  onCheckedChange={toggleDemoMode}
                  disabled={!consentEnabled}
                />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {demoMode
                  ? "Demo mode is active. Simulated dopamine and cortisol data streams are running."
                  : "Enable demo mode to simulate live biosensor data for demonstration purposes."
                }
              </p>
            </CardContent>
          </Card>

          {/* Connection Status */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Device Status</CardTitle>
                <DeviceStatusBadge status={deviceStatus} />
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {deviceStatus === "connected" ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-lg border border-border p-3">
                      <Battery className="h-5 w-5 text-success" />
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Battery</span>
                        <div className="flex items-center gap-2">
                          <Progress value={battery} className="h-1.5 w-16" />
                          <span className="text-sm font-medium text-foreground">{Math.round(battery)}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg border border-border p-3">
                      <Signal className="h-5 w-5 text-primary" />
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Signal Strength</span>
                        <div className="flex items-center gap-2">
                          <Progress value={signalStrength} className="h-1.5 w-16" />
                          <span className="text-sm font-medium text-foreground">{Math.round(signalStrength)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-lg bg-success/10 p-3">
                    <RefreshCw className="h-4 w-4 text-success" />
                    <p className="text-xs text-success">Data syncing successfully. Real-time updates active.</p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-xs text-muted-foreground">Dopamine Level</span>
                      <p className="text-lg font-semibold text-chart-1">{Math.round(dopamine)}</p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-xs text-muted-foreground">Cortisol Level</span>
                      <p className="text-lg font-semibold text-chart-2">{Math.round(cortisol)}</p>
                    </div>
                  </div>

                  <Button variant="outline" className="gap-2 text-danger border-danger/30" onClick={disconnectDevice}>
                    <Power className="h-4 w-4" />
                    Disconnect Device
                  </Button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-4 py-6">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                    {deviceStatus === "connecting" ? (
                      <RefreshCw className="h-8 w-8 text-warning animate-spin" />
                    ) : (
                      <WifiOff className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    {deviceStatus === "connecting"
                      ? "Establishing connection to simulated biosensor..."
                      : "No device connected. Connect to start receiving data."
                    }
                  </p>
                  <Button
                    onClick={connectDevice}
                    disabled={!consentEnabled || deviceStatus === "connecting"}
                    className="gap-2"
                  >
                    <Wifi className="h-4 w-4" />
                    {deviceStatus === "connecting" ? "Connecting..." : "Connect Device"}
                  </Button>
                </div>
              )}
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
