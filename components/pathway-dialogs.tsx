"use client"

import { useState, useEffect } from "react"
import { GraduationCap, Star, Coins, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"
import { SortableItemList } from "@/components/sortable-item-list"
import { cn } from "@/lib/utils"

/* ───── Shared types ───── */

interface ChecklistItem {
  id: string
  label: string
}

interface Phase {
  id: string
  title: string
  description: string
  items: ChecklistItem[]
}

interface Pathway {
  id: string
  title: string
  description: string
  icon: "graduation" | "star" | "coins"
  phases: Phase[]
}

type IconType = Pathway["icon"]

const ICON_OPTIONS: { value: IconType; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "graduation", label: "Graduation", Icon: GraduationCap },
  { value: "star", label: "Star", Icon: Star },
  { value: "coins", label: "Coins", Icon: Coins },
]

/* ───── Icon selector ───── */

function IconSelector({ value, onChange }: { value: IconType; onChange: (v: IconType) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-foreground">Icon</label>
      <div className="flex gap-2">
        {ICON_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg border transition-colors",
              value === opt.value
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-muted/50"
            )}
            aria-label={opt.label}
          >
            <opt.Icon className="h-5 w-5" />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ───── Edit Pathway Dialog ───── */

export function EditPathwayDialog({
  open,
  onOpenChange,
  pathway,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  pathway: Pathway
  onSave: (updated: Pick<Pathway, "title" | "description" | "icon">) => void
}) {
  const [title, setTitle] = useState(pathway.title)
  const [description, setDescription] = useState(pathway.description)
  const [icon, setIcon] = useState<IconType>(pathway.icon)

  useEffect(() => {
    if (open) {
      setTitle(pathway.title)
      setDescription(pathway.description)
      setIcon(pathway.icon)
    }
  }, [open, pathway])

  const handleSave = () => {
    if (!title.trim()) return
    onSave({ title: title.trim(), description: description.trim(), icon })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Pathway</DialogTitle>
          <DialogDescription>Update the pathway title, description, and icon.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pathway-title" className="text-sm font-medium text-foreground">Title</label>
            <input
              id="pathway-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pathway-desc" className="text-sm font-medium text-foreground">Description</label>
            <textarea
              id="pathway-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 resize-none"
            />
          </div>
          <IconSelector value={icon} onChange={setIcon} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!title.trim()}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ───── Delete Confirmation Dialog ───── */

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  onConfirm: () => void
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/* ───── Edit Phase Dialog ───── */

export function EditPhaseDialog({
  open,
  onOpenChange,
  phase,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  phase: Phase
  onSave: (updated: Pick<Phase, "title" | "description" | "items">) => void
}) {
  const [title, setTitle] = useState(phase.title)
  const [description, setDescription] = useState(phase.description)
  const [items, setItems] = useState<ChecklistItem[]>(phase.items)

  useEffect(() => {
    if (open) {
      setTitle(phase.title)
      setDescription(phase.description)
      setItems(phase.items.map((i) => ({ ...i })))
    }
  }, [open, phase])

  const handleSave = () => {
    if (!title.trim()) return
    onSave({
      title: title.trim(),
      description: description.trim(),
      items: items.filter((i) => i.label.trim()),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Phase</DialogTitle>
          <DialogDescription>Update the phase details and checklist items. Drag items to reorder.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="phase-title" className="text-sm font-medium text-foreground">Title</label>
            <input
              id="phase-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="phase-desc" className="text-sm font-medium text-foreground">Description</label>
            <textarea
              id="phase-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 resize-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">Checklist Items</label>
            <SortableItemList items={items} onChange={setItems} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!title.trim()}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ───── Add Phase Dialog ───── */

export function AddPhaseDialog({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (phase: Phase) => void
}) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [items, setItems] = useState<ChecklistItem[]>([
    { id: `item-${Date.now()}`, label: "" },
  ])

  useEffect(() => {
    if (open) {
      setTitle("")
      setDescription("")
      setItems([{ id: `item-${Date.now()}`, label: "" }])
    }
  }, [open])

  const handleSave = () => {
    if (!title.trim()) return
    const filtered = items.filter((i) => i.label.trim())
    onSave({
      id: `custom-phase-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      items: filtered.length > 0 ? filtered : [{ id: `item-${Date.now()}`, label: "First step" }],
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Phase</DialogTitle>
          <DialogDescription>Create a new phase with checklist items.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="new-phase-title" className="text-sm font-medium text-foreground">Title</label>
            <input
              id="new-phase-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Phase title..."
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="new-phase-desc" className="text-sm font-medium text-foreground">Description</label>
            <textarea
              id="new-phase-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Describe what this phase covers..."
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 resize-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">Checklist Items</label>
            <SortableItemList items={items} onChange={setItems} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!title.trim()}>Add Phase</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ───── Create Pathway Dialog ───── */

export function CreatePathwayDialog({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (pathway: Pathway) => void
}) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [icon, setIcon] = useState<IconType>("graduation")
  const [phases, setPhases] = useState<Phase[]>([
    {
      id: `phase-${Date.now()}`,
      title: "",
      description: "",
      items: [{ id: `item-${Date.now()}`, label: "" }],
    },
  ])

  useEffect(() => {
    if (open) {
      setTitle("")
      setDescription("")
      setIcon("graduation")
      setPhases([
        {
          id: `phase-${Date.now()}`,
          title: "",
          description: "",
          items: [{ id: `item-${Date.now()}`, label: "" }],
        },
      ])
    }
  }, [open])

  const addPhaseSlot = () => {
    setPhases((prev) => [
      ...prev,
      {
        id: `phase-${Date.now()}-${prev.length}`,
        title: "",
        description: "",
        items: [{ id: `item-${Date.now()}`, label: "" }],
      },
    ])
  }

  const removePhaseSlot = (idx: number) => {
    setPhases((prev) => prev.filter((_, i) => i !== idx))
  }

  const updatePhase = (idx: number, field: keyof Phase, value: string | ChecklistItem[]) => {
    setPhases((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p))
    )
  }

  const handleSave = () => {
    if (!title.trim()) return
    const validPhases = phases
      .filter((p) => p.title.trim())
      .map((p, idx) => ({
        ...p,
        id: `custom-phase-${Date.now()}-${idx}`,
        title: p.title.trim(),
        description: p.description.trim(),
        items: p.items.filter((i) => i.label.trim()),
      }))
      .map((p) => ({
        ...p,
        items: p.items.length > 0 ? p.items : [{ id: `item-${Date.now()}`, label: "First step" }],
      }))

    if (validPhases.length === 0) return

    onSave({
      id: `custom-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      icon,
      phases: validPhases,
    })
    onOpenChange(false)
  }

  const isValid = title.trim() && phases.some((p) => p.title.trim())

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Pathway</DialogTitle>
          <DialogDescription>Build a new guided journey with phases and checklist items.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="create-pathway-title" className="text-sm font-medium text-foreground">Title</label>
            <input
              id="create-pathway-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My Learning Journey..."
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="create-pathway-desc" className="text-sm font-medium text-foreground">Description</label>
            <textarea
              id="create-pathway-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Describe what this pathway covers..."
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 resize-none"
            />
          </div>
          <IconSelector value={icon} onChange={setIcon} />

          <div className="flex flex-col gap-3">
            <label className="text-sm font-medium text-foreground">Phases</label>
            {phases.map((phase, idx) => (
              <div key={phase.id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Phase {idx + 1}</span>
                  {phases.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePhaseSlot(idx)}
                      className="text-muted-foreground hover:text-destructive"
                      aria-label="Remove phase"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={phase.title}
                  onChange={(e) => updatePhase(idx, "title", e.target.value)}
                  placeholder="Phase title..."
                  className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
                />
                <textarea
                  value={phase.description}
                  onChange={(e) => updatePhase(idx, "description", e.target.value)}
                  rows={2}
                  placeholder="Phase description..."
                  className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 resize-none"
                />
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs text-muted-foreground">Checklist items</span>
                  <SortableItemList
                    items={phase.items}
                    onChange={(newItems) => updatePhase(idx, "items", newItems)}
                  />
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={addPhaseSlot}>
              <Plus className="h-3.5 w-3.5" />
              Add another phase
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!isValid}>Create Pathway</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
