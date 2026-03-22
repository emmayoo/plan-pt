"use client"

import * as React from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Check, GripVertical, Play, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { TagBadges } from "@/components/tags/tag-badges"

import { formatCountdown, statusLabel, statusPillClass } from "./planner-format"
import type { Task } from "./types"

export type SortableTaskRowProps = {
  task: Task
  /** 같은 templateId를 가진 할 일이 오늘 목록에 몇 개인지 (목·UI용; 실제 통계는 DB에서) */
  seriesStats: { total: number; done: number }
  isTimerActive: boolean
  remainingSeconds: number
  onComplete: () => void
  onCancel: () => void
  onStartTimer: (minutes: number) => void
}

export function SortableTaskRow(props: SortableTaskRowProps) {
  const {
    task,
    seriesStats,
    isTimerActive,
    remainingSeconds,
    onComplete,
    onCancel,
    onStartTimer,
  } = props

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const [timerOpen, setTimerOpen] = React.useState(false)
  const [customMinutes, setCustomMinutes] = React.useState("")

  const done = task.status === "done"
  const canceled = task.status === "canceled"
  const locked = done || canceled
  const dotClass = task.categoryDotClass ?? "bg-muted-foreground"

  const activeGlow =
    "border-blue-500/50 bg-blue-500/[0.07] shadow-[0_0_0_1px_rgba(59,130,246,0.35),0_0_24px_-4px_rgba(59,130,246,0.35)]"

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group rounded-xl border bg-card/80 p-3 shadow-sm ring-1 ring-foreground/5 transition-[box-shadow,border-color,background-color]",
        isDragging && "z-10 opacity-90 shadow-lg ring-2 ring-primary/30",
        done && "opacity-80",
        canceled && "opacity-45",
        isTimerActive && activeGlow
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          className={cn(
            "mt-1.5 flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-muted/80 hover:text-foreground active:cursor-grabbing",
            locked && "pointer-events-none opacity-40"
          )}
          aria-label="드래그하여 순서 변경"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>

        <span
          className={cn("mt-2 size-2.5 shrink-0 rounded-full", dotClass)}
          aria-hidden
        />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <p
              className={cn(
                "font-medium tracking-tight text-foreground",
                done && "text-muted-foreground line-through decoration-emerald-500/80",
                canceled && "text-muted-foreground line-through decoration-red-500/70"
              )}
            >
              {task.title}
            </p>
            {task.tagIds?.length ? (
              <TagBadges tagIds={task.tagIds} compact className="text-xs" />
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {typeof task.durationMinutes === "number" ? (
              <span>{task.durationMinutes}분</span>
            ) : null}
            <span
              className={cn(
                "inline-flex items-center rounded-md px-2 py-0.5 text-[0.7rem] font-medium",
                statusPillClass(task.status)
              )}
            >
              {statusLabel(task.status)}
            </span>
            {isTimerActive ? (
              <span className="font-mono text-sm tabular-nums text-blue-300">
                {formatCountdown(remainingSeconds)}
              </span>
            ) : null}
          </div>
          <p className="text-[0.7rem] text-muted-foreground/90">
            같은 계획 줄기 · 오늘 목록 {seriesStats.total}건 · 완료 {seriesStats.done}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Popover open={timerOpen} onOpenChange={setTimerOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled={locked}
                  className="rounded-lg"
                  aria-label="타이머 시작"
                >
                  <Play className="size-3.5" />
                </Button>
              }
            />
            <PopoverContent align="end" className="w-64">
              <PopoverHeader>
                <PopoverTitle>타이머</PopoverTitle>
              </PopoverHeader>
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      onStartTimer(25)
                      setTimerOpen(false)
                    }}
                  >
                    25분
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      onStartTimer(50)
                      setTimerOpen(false)
                    }}
                  >
                    50분
                  </Button>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`custom-${task.id}`} className="text-xs">
                    직접 입력 (분)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id={`custom-${task.id}`}
                      inputMode="numeric"
                      placeholder="예: 40"
                      value={customMinutes}
                      onChange={(e) => setCustomMinutes(e.target.value)}
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        const n = Number.parseInt(customMinutes, 10)
                        if (!Number.isFinite(n) || n <= 0) return
                        onStartTimer(n)
                        setCustomMinutes("")
                        setTimerOpen(false)
                      }}
                    >
                      시작
                    </Button>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled={locked}
            className="rounded-lg text-emerald-400 hover:text-emerald-300"
            aria-label="완료 처리"
            onClick={onComplete}
          >
            <Check className="size-3.5" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled={canceled}
            className="rounded-lg text-red-400 hover:text-red-300"
            aria-label="할 일 취소"
            onClick={onCancel}
          >
            <X className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
