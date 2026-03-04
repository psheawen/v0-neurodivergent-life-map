"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Brain, Activity, BarChart3, Pill, Settings, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useBiosensor } from "@/lib/biosensor-engine"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Home", icon: Brain },
  { href: "/device", label: "Device", icon: Activity },
  { href: "/dashboard/physiology", label: "Physiology", icon: BarChart3 },
  { href: "/dashboard/focus-insights", label: "Focus", icon: BarChart3 },
  { href: "/settings/medication", label: "Medication", icon: Pill },
]

function CognitiveStateBadge({ state }: { state: string }) {
  const colors: Record<string, string> = {
    "stable-focus": "bg-success text-success-foreground",
    "stress-rising": "bg-warning text-warning-foreground",
    "attention-decline": "bg-[#e9c46a] text-foreground",
    "emotional-overload": "bg-danger text-danger-foreground",
  }
  const labels: Record<string, string> = {
    "stable-focus": "Stable Focus",
    "stress-rising": "Stress Rising",
    "attention-decline": "Attention Decline",
    "emotional-overload": "Emotional Overload",
  }
  return (
    <Badge className={cn("text-xs font-medium", colors[state])}>
      {labels[state]}
    </Badge>
  )
}

export function NavHeader() {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const { demoMode, deviceStatus, cognitiveState, stressLevel, adaptiveMode } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  return (
    <header className={cn(
      "sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-sm transition-all duration-500",
      isStressed && "bg-calm/90"
    )}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            <span className="text-lg font-semibold text-foreground">NeuroLife Map</span>
          </div>
          {demoMode && deviceStatus === "connected" && (
            <CognitiveStateBadge state={cognitiveState} />
          )}
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map(item => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "gap-2 text-sm",
                    isStressed && "text-base"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className={cn(isStressed && "sr-only md:not-sr-only")}>{item.label}</span>
                </Button>
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          {demoMode && (
            <Badge variant="outline" className="text-xs text-primary border-primary">
              Demo Mode
            </Badge>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-2 md:hidden">
        {navItems.map(item => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link key={item.href} href={item.href}>
              <Button variant={isActive ? "default" : "ghost"} size="sm" className="gap-1.5 text-xs whitespace-nowrap">
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Button>
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
