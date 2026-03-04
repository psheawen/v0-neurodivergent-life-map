"use client"

import { ShieldCheck } from "lucide-react"

export function EthicsBanner() {
  return (
    <div className="border-b border-border bg-calm/50 px-4 py-2">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Non-Diagnostic System &mdash; This platform provides advisory insights only. No medical advice is given. All biosensor data is simulated for demonstration purposes.
        </p>
      </div>
    </div>
  )
}
