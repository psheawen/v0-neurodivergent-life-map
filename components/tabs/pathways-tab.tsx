"use client"

import { useState, useCallback } from "react"
import {
  GraduationCap,
  Star,
  Coins,
  Lock,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  MoreHorizontal,
  Pencil,
  Trash2,
  Plus,
  GripVertical,
} from "lucide-react"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useBiosensor } from "@/lib/biosensor-engine"
import { useAssessment } from "@/lib/assessment-context"
import { useVoice } from "@/hooks/use-voice"
import { cn } from "@/lib/utils"
import { PathwayChatbot } from "@/components/education-chatbot"
import {
  EditPathwayDialog,
  DeleteConfirmDialog,
  EditPhaseDialog,
  AddPhaseDialog,
  CreatePathwayDialog,
} from "@/components/pathway-dialogs"

/* ───── Pathway data ───── */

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

const initialPathways: Pathway[] = [
  {
    id: "education",
    title: "Education Pathway",
    description: "Navigate educational opportunities with confidence, from entry requirements to graduation.",
    icon: "graduation",
    phases: [
      {
        id: "edu-1",
        title: "Phase 1: Explore Your Options",
        description: "Understand what educational paths are available and which suit your learning style.",
        items: [
          { id: "e1a", label: "Research courses or programmes that interest you" },
          { id: "e1b", label: "Check entry requirements and accessibility support" },
          { id: "e1c", label: "Contact disability or learning support services" },
          { id: "e1d", label: "Attend an open day or virtual information session" },
        ],
      },
      {
        id: "edu-2",
        title: "Phase 2: Prepare Your Application",
        description: "Gather materials and build a strong application that reflects your abilities.",
        items: [
          { id: "e2a", label: "Write a personal statement highlighting your strengths" },
          { id: "e2b", label: "Request references or recommendation letters" },
          { id: "e2c", label: "Prepare any portfolio or supporting evidence" },
          { id: "e2d", label: "Submit your application before the deadline" },
        ],
      },
      {
        id: "edu-3",
        title: "Phase 3: Transition and Settle In",
        description: "Set yourself up for success from day one in your new learning environment.",
        items: [
          { id: "e3a", label: "Register with student support or disability services" },
          { id: "e3b", label: "Set up your study environment at home or campus" },
          { id: "e3c", label: "Create a weekly schedule that includes rest and breaks" },
          { id: "e3d", label: "Connect with a peer group or study buddy" },
        ],
      },
      {
        id: "edu-4",
        title: "Phase 4: Sustain and Thrive",
        description: "Build habits and seek support to maintain momentum throughout your studies.",
        items: [
          { id: "e4a", label: "Set up regular check-ins with your tutor or mentor" },
          { id: "e4b", label: "Use assistive technology tools for note-taking and revision" },
          { id: "e4c", label: "Celebrate each milestone and track your progress" },
          { id: "e4d", label: "Plan your next steps before graduation" },
        ],
      },
    ],
  },
  {
    id: "strengths",
    title: "Strength Discovery",
    description: "Identify, validate, and develop your natural strengths into real-world capabilities.",
    icon: "star",
    phases: [
      {
        id: "str-1",
        title: "Phase 1: Self-Awareness",
        description: "Recognize and name the abilities that come naturally to you.",
        items: [
          { id: "s1a", label: "Complete the assessments on this platform" },
          { id: "s1b", label: "List 5 things you do better than most people around you" },
          { id: "s1c", label: "Ask 2 trusted people what they see as your strengths" },
          { id: "s1d", label: "Reflect on tasks that put you in a flow state" },
        ],
      },
      {
        id: "str-2",
        title: "Phase 2: Exploration",
        description: "Test your strengths in different contexts to see where they shine brightest.",
        items: [
          { id: "s2a", label: "Try a project or hobby that uses your top strength" },
          { id: "s2b", label: "Volunteer or shadow someone in a strength-aligned role" },
          { id: "s2c", label: "Document what worked well and what felt energising" },
          { id: "s2d", label: "Identify 2-3 potential career areas that match" },
        ],
      },
      {
        id: "str-3",
        title: "Phase 3: Development",
        description: "Deliberately build skills around your strengths to reach a professional level.",
        items: [
          { id: "s3a", label: "Take a course or training in your chosen strength area" },
          { id: "s3b", label: "Create a portfolio or evidence of your work" },
          { id: "s3c", label: "Seek feedback from a mentor or peer" },
          { id: "s3d", label: "Set 3-month goals for skill growth" },
        ],
      },
    ],
  },
  {
    id: "scholarship",
    title: "Scholarship Journey",
    description: "Navigate the process of finding and securing financial support for your education and development.",
    icon: "coins",
    phases: [
      {
        id: "sch-1",
        title: "Phase 1: Research Opportunities",
        description: "Find scholarships, grants, and funding that match your profile and needs.",
        items: [
          { id: "f1a", label: "Search for neurodivergent-specific scholarships and grants" },
          { id: "f1b", label: "Check government disability or education support funds" },
          { id: "f1c", label: "Look into institution-specific bursaries and awards" },
          { id: "f1d", label: "Create a spreadsheet of opportunities with deadlines" },
        ],
      },
      {
        id: "sch-2",
        title: "Phase 2: Prepare Applications",
        description: "Craft compelling applications that tell your unique story.",
        items: [
          { id: "f2a", label: "Write a personal statement about your journey and goals" },
          { id: "f2b", label: "Gather evidence of achievements and community involvement" },
          { id: "f2c", label: "Request supporting letters from teachers or mentors" },
          { id: "f2d", label: "Review and proofread all materials before submission" },
        ],
      },
      {
        id: "sch-3",
        title: "Phase 3: Submit and Follow Up",
        description: "Submit your applications and manage the waiting and response process.",
        items: [
          { id: "f3a", label: "Submit all applications before their deadlines" },
          { id: "f3b", label: "Prepare for any interviews or additional requirements" },
          { id: "f3c", label: "Follow up politely if you have not heard back" },
          { id: "f3d", label: "If unsuccessful, ask for feedback and try again next cycle" },
        ],
      },
    ],
  },
]

/* ───── Icon helper ───── */

function PathwayIcon({ type, className }: { type: "graduation" | "star" | "coins"; className?: string }) {
  if (type === "graduation") return <GraduationCap className={className} />
  if (type === "star") return <Star className={className} />
  return <Coins className={className} />
}

/* ───── Sortable Phase component ───── */

function SortablePhaseCard({
  phase,
  pathwayId,
  isUnlocked,
  isCompleted,
  checkedItems,
  onToggleItem,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
}: {
  phase: Phase
  pathwayId: string
  isUnlocked: boolean
  isCompleted: boolean
  checkedItems: Set<string>
  onToggleItem: (itemId: string) => void
  isExpanded: boolean
  onToggleExpand: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const { speaking, supported, speakText, stopSpeaking } = useVoice()
  const doneCount = phase.items.filter((i) => checkedItems.has(i.id)).length
  const totalCount = phase.items.length
  const progress = Math.round((doneCount / totalCount) * 100)
  const phaseText = `${phase.title}. ${phase.description}. Steps: ${phase.items.map((i) => i.label).join(". ")}`

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: phase.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} className={cn(isDragging && "z-50 opacity-90")}>
      <Card
        className={cn(
          "transition-all",
          !isUnlocked && "opacity-60",
          isCompleted && "border-success/30",
          isExpanded && isUnlocked && "border-primary/30 shadow-sm"
        )}
      >
        <CardHeader className={cn("pb-2", isUnlocked && "cursor-pointer")} onClick={() => isUnlocked && onToggleExpand()}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <button
                type="button"
                className="mt-0.5 shrink-0 cursor-grab touch-none text-muted-foreground hover:text-foreground"
                {...attributes}
                {...listeners}
                aria-label="Drag to reorder phase"
                onClick={(e) => e.stopPropagation()}
              >
                <GripVertical className="h-4 w-4" />
              </button>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-sm">{phase.title}</CardTitle>
                  {isCompleted && (
                    <Badge className="bg-success/10 text-success border-0 text-xs">Complete</Badge>
                  )}
                  {!isUnlocked && (
                    <Badge variant="outline" className="text-xs gap-1">
                      <Lock className="h-3 w-3" />
                      Locked
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{phase.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {isUnlocked && supported.tts && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    speaking ? stopSpeaking() : speakText(phaseText)
                  }}
                  aria-label={speaking ? "Stop reading" : "Listen to phase"}
                >
                  {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Phase options"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit() }}>
                    <Pencil className="h-4 w-4" />
                    Edit Phase
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={(e) => { e.stopPropagation(); onDelete() }}>
                    <Trash2 className="h-4 w-4" />
                    Delete Phase
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {isUnlocked &&
                (isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ))}
            </div>
          </div>
          {isUnlocked && (
            <div className="flex items-center gap-2 pt-1 pl-6">
              <Progress value={progress} className="h-1.5 flex-1" />
              <span className="text-xs text-muted-foreground">
                {doneCount}/{totalCount}
              </span>
            </div>
          )}
        </CardHeader>
        {isExpanded && isUnlocked && (
          <CardContent className="flex flex-col gap-2 pt-0">
            {phase.items.map((item) => {
              const done = checkedItems.has(item.id)
              return (
                <button
                  key={item.id}
                  onClick={() => onToggleItem(item.id)}
                  className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-left transition-colors hover:bg-muted/50"
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className={cn("text-sm leading-relaxed", done && "text-muted-foreground line-through")}>
                    {item.label}
                  </span>
                </button>
              )
            })}
          </CardContent>
        )}
      </Card>
    </div>
  )
}

/* ───── Main component ───── */

export function PathwaysTab() {
  const [selectedPathway, setSelectedPathway] = useState<string | null>(null)
  const [expandedPhase, setExpandedPhase] = useState<string | null>(null)
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())
  const [pathways, setPathways] = useState<Pathway[]>(initialPathways)
  const { completePhase, isPhaseCompleted, isPhaseUnlocked } = useAssessment()
  const { recordClick, adaptiveMode, stressLevel } = useBiosensor()
  const isStressed = adaptiveMode && stressLevel === "high"

  // Dialog states
  const [editPathwayOpen, setEditPathwayOpen] = useState(false)
  const [editPathwayTarget, setEditPathwayTarget] = useState<Pathway | null>(null)
  const [deletePathwayOpen, setDeletePathwayOpen] = useState(false)
  const [deletePathwayTarget, setDeletePathwayTarget] = useState<Pathway | null>(null)
  const [editPhaseOpen, setEditPhaseOpen] = useState(false)
  const [editPhaseTarget, setEditPhaseTarget] = useState<{ pathwayId: string; phase: Phase } | null>(null)
  const [deletePhaseOpen, setDeletePhaseOpen] = useState(false)
  const [deletePhaseTarget, setDeletePhaseTarget] = useState<{ pathwayId: string; phaseId: string } | null>(null)
  const [addPhaseOpen, setAddPhaseOpen] = useState(false)
  const [createPathwayOpen, setCreatePathwayOpen] = useState(false)

  const selected = pathways.find((p) => p.id === selectedPathway)

  // DnD sensors for phase reordering
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  /* ── Chatbot callbacks ── */

  const addCustomPhase = useCallback((pathwayId: string, phase: Phase) => {
    setPathways((prev) =>
      prev.map((p) => (p.id === pathwayId ? { ...p, phases: [...p.phases, phase] } : p))
    )
  }, [])

  const addCustomPathway = useCallback((pathway: Pathway) => {
    setPathways((prev) => [...prev, pathway])
  }, [])

  /* ── Pathway CRUD ── */

  const handleEditPathway = (updated: Pick<Pathway, "title" | "description" | "icon">) => {
    if (!editPathwayTarget) return
    setPathways((prev) =>
      prev.map((p) => (p.id === editPathwayTarget.id ? { ...p, ...updated } : p))
    )
  }

  const handleDeletePathway = () => {
    if (!deletePathwayTarget) return
    setPathways((prev) => prev.filter((p) => p.id !== deletePathwayTarget.id))
    if (selectedPathway === deletePathwayTarget.id) {
      setSelectedPathway(null)
    }
    setDeletePathwayOpen(false)
  }

  const handleCreatePathway = (pathway: Pathway) => {
    setPathways((prev) => [...prev, pathway])
  }

  /* ── Phase CRUD ── */

  const handleEditPhase = (updated: Pick<Phase, "title" | "description" | "items">) => {
    if (!editPhaseTarget) return
    setPathways((prev) =>
      prev.map((p) =>
        p.id === editPhaseTarget.pathwayId
          ? {
              ...p,
              phases: p.phases.map((ph) =>
                ph.id === editPhaseTarget.phase.id ? { ...ph, ...updated } : ph
              ),
            }
          : p
      )
    )
  }

  const handleDeletePhase = () => {
    if (!deletePhaseTarget) return
    setPathways((prev) =>
      prev.map((p) =>
        p.id === deletePhaseTarget.pathwayId
          ? { ...p, phases: p.phases.filter((ph) => ph.id !== deletePhaseTarget.phaseId) }
          : p
      )
    )
    setDeletePhaseOpen(false)
  }

  const handleAddPhase = (phase: Phase) => {
    if (!selectedPathway) return
    setPathways((prev) =>
      prev.map((p) => (p.id === selectedPathway ? { ...p, phases: [...p.phases, phase] } : p))
    )
  }

  /* ── Phase reordering ── */

  const handlePhaseDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || !selected || active.id === over.id) return

    const oldIndex = selected.phases.findIndex((p) => p.id === active.id)
    const newIndex = selected.phases.findIndex((p) => p.id === over.id)

    setPathways((prev) =>
      prev.map((p) =>
        p.id === selected.id
          ? { ...p, phases: arrayMove(p.phases, oldIndex, newIndex) }
          : p
      )
    )
  }

  /* ── Context string for AI ── */

  const pathwayContext = pathways
    .map((p) => {
      const phases = p.phases
        .map((ph) => {
          const completed = isPhaseCompleted(p.id, ph.id)
          return `${ph.title} (${completed ? "completed" : "in progress"})`
        })
        .join(", ")
      return `${p.title} [id: ${p.id}]: ${phases}`
    })
    .join(" | ")

  const toggleItem = (pathwayId: string, phaseId: string, itemId: string, phaseItems: ChecklistItem[]) => {
    recordClick()
    setCheckedItems((prev) => {
      const next = new Set(prev)
      if (next.has(itemId)) {
        next.delete(itemId)
      } else {
        next.add(itemId)
      }
      const allDone = phaseItems.every((i) => next.has(i.id))
      if (allDone) {
        completePhase(pathwayId, phaseId)
      }
      return next
    })
  }

  return (
    <div className={cn("flex flex-col gap-6", isStressed && "gap-8")}>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground">Guided Pathways</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Step-by-step guided journeys across Education, Strength Discovery, and Scholarships. Complete each phase to unlock the next.
        </p>
      </div>

      {/* Pathway selector */}
      <div className={cn("grid gap-4", !isStressed && "sm:grid-cols-2 lg:grid-cols-3")}>
        {pathways.map((pathway) => {
          const isActive = selectedPathway === pathway.id
          const phaseIds = pathway.phases.map((p) => p.id)
          const completedCount = phaseIds.filter((pid) => isPhaseCompleted(pathway.id, pid)).length
          const totalPhases = phaseIds.length
          const pathwayProgress = Math.round((completedCount / totalPhases) * 100)

          return (
            <Card
              key={pathway.id}
              className={cn(
                "cursor-pointer border-border/60 transition-all hover:shadow-md",
                isActive && "border-primary/40 ring-1 ring-primary/20"
              )}
              onClick={() => {
                recordClick()
                setSelectedPathway(isActive ? null : pathway.id)
                setExpandedPhase(null)
              }}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <PathwayIcon type={pathway.icon} className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-sm truncate">{pathway.title}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {completedCount}/{totalPhases} phases
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 shrink-0 p-0"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="Pathway options"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation()
                          setEditPathwayTarget(pathway)
                          setEditPathwayOpen(true)
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                        Edit Pathway
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeletePathwayTarget(pathway)
                          setDeletePathwayOpen(true)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Pathway
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground leading-relaxed mb-2">{pathway.description}</p>
                <Progress value={pathwayProgress} className="h-1.5" />
              </CardContent>
            </Card>
          )
        })}

        {/* Create Pathway card */}
        <Card
          className="cursor-pointer border-dashed border-border/60 transition-all hover:shadow-md hover:border-primary/40"
          onClick={() => setCreatePathwayOpen(true)}
        >
          <div className="flex h-full flex-col items-center justify-center gap-2 py-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-dashed border-border bg-muted/30">
              <Plus className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">Create Pathway</p>
            <p className="text-xs text-muted-foreground/70">Add a custom guided journey</p>
          </div>
        </Card>
      </div>

      {/* Phase detail with drag-and-drop */}
      {selected && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <PathwayIcon type={selected.icon} className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">{selected.title}</h3>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handlePhaseDragEnd}>
            <SortableContext items={selected.phases.map((p) => p.id)} strategy={verticalListSortingStrategy}>
              {selected.phases.map((phase) => {
                const phaseIds = selected.phases.map((p) => p.id)
                const unlocked = isPhaseUnlocked(selected.id, phase.id, phaseIds)
                const completed = isPhaseCompleted(selected.id, phase.id)

                return (
                  <SortablePhaseCard
                    key={phase.id}
                    phase={phase}
                    pathwayId={selected.id}
                    isUnlocked={unlocked}
                    isCompleted={completed}
                    checkedItems={checkedItems}
                    onToggleItem={(itemId) => toggleItem(selected.id, phase.id, itemId, phase.items)}
                    isExpanded={expandedPhase === phase.id}
                    onToggleExpand={() => setExpandedPhase(expandedPhase === phase.id ? null : phase.id)}
                    onEdit={() => {
                      setEditPhaseTarget({ pathwayId: selected.id, phase })
                      setEditPhaseOpen(true)
                    }}
                    onDelete={() => {
                      setDeletePhaseTarget({ pathwayId: selected.id, phaseId: phase.id })
                      setDeletePhaseOpen(true)
                    }}
                  />
                )
              })}
            </SortableContext>
          </DndContext>

          {/* Add Phase button */}
          <Button
            variant="outline"
            className="gap-2 border-dashed"
            onClick={() => setAddPhaseOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Add Phase
          </Button>
        </div>
      )}

      {/* Pathway Advisor Chatbot */}
      <PathwayChatbot
        onAddPhase={addCustomPhase}
        onAddPathway={addCustomPathway}
        pathwayContext={pathwayContext}
        isStressed={isStressed}
      />

      {/* ── Dialogs ── */}

      {editPathwayTarget && (
        <EditPathwayDialog
          open={editPathwayOpen}
          onOpenChange={setEditPathwayOpen}
          pathway={editPathwayTarget}
          onSave={handleEditPathway}
        />
      )}

      <DeleteConfirmDialog
        open={deletePathwayOpen}
        onOpenChange={setDeletePathwayOpen}
        title="Delete Pathway"
        description={`Are you sure you want to delete "${deletePathwayTarget?.title}"? This will remove the pathway and all its phases. This action cannot be undone.`}
        onConfirm={handleDeletePathway}
      />

      {editPhaseTarget && (
        <EditPhaseDialog
          open={editPhaseOpen}
          onOpenChange={setEditPhaseOpen}
          phase={editPhaseTarget.phase}
          onSave={handleEditPhase}
        />
      )}

      <DeleteConfirmDialog
        open={deletePhaseOpen}
        onOpenChange={setDeletePhaseOpen}
        title="Delete Phase"
        description="Are you sure you want to delete this phase? All checklist items within it will be removed. This action cannot be undone."
        onConfirm={handleDeletePhase}
      />

      <AddPhaseDialog
        open={addPhaseOpen}
        onOpenChange={setAddPhaseOpen}
        onSave={handleAddPhase}
      />

      <CreatePathwayDialog
        open={createPathwayOpen}
        onOpenChange={setCreatePathwayOpen}
        onSave={handleCreatePathway}
      />
    </div>
  )
}
