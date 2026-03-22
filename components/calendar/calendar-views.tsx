"use client"

import * as React from "react"
import { Check, Circle, X } from "lucide-react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  useCalendarEventStore,
  type CalendarTask,
  type CalendarTaskStatus,
} from "@/lib/stores/calendar-event-store"
import { useReflectionStore } from "@/lib/stores/reflection-store"

import {
  addDays,
  dateToYmd,
  formatDayLong,
  formatListCardTitle,
  formatMonthYear,
  formatWeekRange,
  isToday,
  startOfMonth,
  startOfWeekSunday,
} from "./calendar-date"

const QUICK_DOTS = [
  { className: "bg-primary", label: "기본" },
  { className: "bg-cyan-500", label: "시안" },
  { className: "bg-emerald-500", label: "그린" },
  { className: "bg-violet-500", label: "바이올렛" },
  { className: "bg-amber-500", label: "앰버" },
] as const

function reflectionPreview(text: string, max = 140): string {
  const t = text.trim()
  if (!t) return ""
  return t.length <= max ? t : `${t.slice(0, max)}…`
}

function CalendarTaskRow({
  dateKey,
  task,
}: {
  dateKey: string
  task: CalendarTask
}) {
  const setTaskStatus = useCalendarEventStore((s) => s.setTaskStatus)
  const done = task.status === "done"
  const canceled = task.status === "canceled"

  function cycle() {
    if (canceled) return
    setTaskStatus(dateKey, task.id, done ? "pending" : "done")
  }

  return (
    <div className="flex items-start gap-2.5 rounded-lg py-1 text-sm">
      <span
        className={cn("mt-1.5 size-2 shrink-0 rounded-full", task.dotClass)}
        aria-hidden
      />
      <button
        type="button"
        onClick={cycle}
        disabled={canceled}
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border border-border/80 transition-colors",
          !done && !canceled && "hover:bg-muted",
          canceled && "cursor-not-allowed opacity-50"
        )}
        aria-label={done ? "완료 취소" : "완료로 표시"}
      >
        {done ? (
          <Check className="size-3.5 text-emerald-500" strokeWidth={2.5} />
        ) : canceled ? (
          <X className="size-3.5 text-destructive" strokeWidth={2.5} />
        ) : (
          <Circle className="size-3 text-muted-foreground/50" strokeWidth={2} />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "leading-snug",
            done && "text-muted-foreground line-through",
            canceled && "text-muted-foreground line-through opacity-70"
          )}
        >
          {task.title}
        </p>
        {!canceled ? (
          <button
            type="button"
            className="mt-0.5 text-[0.65rem] text-muted-foreground underline-offset-2 hover:text-destructive hover:underline"
            onClick={() =>
              setTaskStatus(dateKey, task.id, "canceled" as CalendarTaskStatus)
            }
          >
            취소 처리
          </button>
        ) : null}
      </div>
    </div>
  )
}

function QuickAddBar({ dateKey }: { dateKey: string }) {
  const addTask = useCalendarEventStore((s) => s.addTask)
  const [title, setTitle] = React.useState("")
  const [dot, setDot] = React.useState<string>(QUICK_DOTS[0].className)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    addTask(dateKey, title, dot)
    setTitle("")
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-2 rounded-xl border border-border/60 bg-muted/20 p-3 sm:flex-row sm:items-center"
    >
      <div className="flex flex-wrap gap-1.5">
        {QUICK_DOTS.map((d) => (
          <button
            key={d.className}
            type="button"
            aria-label={d.label}
            aria-pressed={dot === d.className}
            className={cn(
              "size-7 rounded-full ring-2 ring-offset-2 ring-offset-background transition-shadow",
              d.className,
              dot === d.className
                ? "ring-foreground"
                : "ring-transparent hover:ring-muted-foreground/30"
            )}
            onClick={() => setDot(d.className)}
          />
        ))}
      </div>
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="빠른 일정 추가…"
        className="h-9 flex-1 bg-background/80"
      />
      <Button type="submit" size="sm" className="shrink-0">
        추가
      </Button>
    </form>
  )
}

type MonthGridProps = {
  cursor: Date
  onPickDay: (d: Date) => void
}

export function CalendarMonthGrid({ cursor, onPickDay }: MonthGridProps) {
  const eventsByDate = useCalendarEventStore((s) => s.eventsByDate)
  const reflections = useReflectionStore((s) => s.byDate)

  const monthStart = startOfMonth(cursor)
  const gridStart = startOfWeekSunday(monthStart)
  const cells: Date[] = []
  for (let i = 0; i < 42; i++) {
    cells.push(addDays(gridStart, i))
  }

  const weekLabels = ["일", "월", "화", "수", "목", "금", "토"]

  return (
    <div className="rounded-2xl border border-border/80 bg-card/30 p-3 shadow-sm sm:p-4">
      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[0.65rem] font-medium tracking-wide text-muted-foreground uppercase">
        {weekLabels.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d) => {
          const ymd = dateToYmd(d)
          const inMonth = d.getMonth() === cursor.getMonth()
          const tasks = eventsByDate[ymd] ?? []
          const refl = reflections[ymd]
          const today = isToday(d)

          return (
            <button
              key={ymd}
              type="button"
              onClick={() => onPickDay(d)}
              className={cn(
                "flex min-h-17 flex-col rounded-xl border border-transparent p-1.5 text-left transition-all hover:border-border/80 hover:bg-muted/40 sm:min-h-22 sm:p-2",
                !inMonth && "opacity-35",
                today &&
                  "border-primary/40 bg-primary/5 ring-1 ring-primary/25"
              )}
            >
              <span
                className={cn(
                  "text-xs font-medium tabular-nums sm:text-sm",
                  today && "text-primary"
                )}
              >
                {d.getDate()}
              </span>
              <div className="mt-auto flex flex-wrap gap-0.5">
                {tasks.slice(0, 3).map((t) => (
                  <span
                    key={t.id}
                    className={cn("size-1.5 rounded-full", t.dotClass)}
                    aria-hidden
                  />
                ))}
                {tasks.length > 3 ? (
                  <span className="text-[0.55rem] text-muted-foreground">
                    +{tasks.length - 3}
                  </span>
                ) : null}
                {refl && tasks.length === 0 ? (
                  <span
                    className="max-w-full truncate text-[0.55rem] text-muted-foreground"
                    title={refl}
                  >
                    회고
                  </span>
                ) : null}
                {refl && tasks.length > 0 ? (
                  <span
                    className="size-1.5 rounded-full bg-muted-foreground/40"
                    title="회고 있음"
                    aria-label="회고 있음"
                  />
                ) : null}
              </div>
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-center text-[0.7rem] text-muted-foreground">
        셀을 누르면 <strong className="text-foreground">일</strong> 보기로
        이동합니다.
      </p>
    </div>
  )
}

type WeekViewProps = {
  weekStart: Date
  onSelectDay: (d: Date) => void
}

export function CalendarWeekView({ weekStart, onSelectDay }: WeekViewProps) {
  const eventsByDate = useCalendarEventStore((s) => s.eventsByDate)
  const reflections = useReflectionStore((s) => s.byDate)
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <div className="overflow-x-auto rounded-2xl border border-border/80 bg-card/30 shadow-sm">
      <div className="grid min-w-[720px] grid-cols-7 divide-x divide-border/60">
        {days.map((d) => {
          const ymd = dateToYmd(d)
          const tasks = eventsByDate[ymd] ?? []
          const refl = reflections[ymd]
          const today = isToday(d)
          return (
            <div
              key={ymd}
              className={cn(
                "flex min-h-[280px] flex-col bg-background/20 p-2 sm:p-3",
                today && "bg-primary/4"
              )}
            >
              <button
                type="button"
                onClick={() => onSelectDay(d)}
                className={cn(
                  "mb-2 rounded-lg px-1 py-1 text-left transition-colors hover:bg-muted/50",
                  today && "text-primary"
                )}
              >
                <div className="text-[0.65rem] font-medium text-muted-foreground">
                  {d.toLocaleDateString("ko-KR", { weekday: "short" })}
                </div>
                <div className="text-lg font-semibold tabular-nums">
                  {d.getDate()}
                </div>
              </button>
              <div className="flex-1 space-y-1 overflow-y-auto">
                {tasks.map((t) => (
                  <CalendarTaskRow key={t.id} dateKey={ymd} task={t} />
                ))}
                {refl ? (
                  <p className="mt-2 border-t border-border/50 pt-2 text-[0.7rem] text-muted-foreground line-clamp-3">
                    {reflectionPreview(refl)}
                  </p>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
      <p className="border-t border-border/60 px-3 py-2 text-center text-[0.7rem] text-muted-foreground">
        {formatWeekRange(weekStart)}
      </p>
    </div>
  )
}

type DayViewProps = {
  day: Date
}

export function CalendarDayView({ day }: DayViewProps) {
  const ymd = dateToYmd(day)
  const eventsByDate = useCalendarEventStore((s) => s.eventsByDate)
  const reflections = useReflectionStore((s) => s.byDate)
  const tasks = eventsByDate[ymd] ?? []
  const reflection = reflections[ymd] ?? ""

  return (
    <div className="space-y-5">
      <div
        className={cn(
          "rounded-2xl border border-border/80 bg-card/40 p-4 sm:p-6",
          isToday(day) && "ring-1 ring-primary/30"
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {formatDayLong(day)}
            </p>
            {isToday(day) ? (
              <span className="mt-1 inline-flex rounded-full bg-primary/15 px-2 py-0.5 text-[0.65rem] font-medium text-primary">
                오늘
              </span>
            ) : null}
          </div>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "no-underline"
            )}
          >
            오늘 화면에서 계획 짜기
          </Link>
        </div>

        <div className="mt-6 space-y-1">
          {tasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              등록된 일정이 없습니다. 아래에서 추가하거나 오늘 화면을 이용해
              보세요.
            </p>
          ) : (
            tasks.map((t) => (
              <CalendarTaskRow key={t.id} dateKey={ymd} task={t} />
            ))
          )}
        </div>

        <div className="mt-6 border-t border-border/60 pt-4">
          <p className="text-xs font-medium text-muted-foreground">회고 미리보기</p>
          {reflection ? (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {reflection}
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              이 날짜에 저장된 회고가 없습니다.{" "}
              <Link href="/" className="text-primary underline-offset-4 hover:underline">
                오늘 탭
              </Link>
              에서 작성할 수 있어요.
            </p>
          )}
        </div>
      </div>

      <QuickAddBar dateKey={ymd} />
    </div>
  )
}

type ListViewProps = {
  anchor: Date
  daysBack?: number
  onOpenDay: (d: Date) => void
}

export function CalendarListView({
  anchor,
  daysBack = 56,
  onOpenDay,
}: ListViewProps) {
  const eventsByDate = useCalendarEventStore((s) => s.eventsByDate)
  const reflections = useReflectionStore((s) => s.byDate)

  const rows: Date[] = []
  for (let i = 0; i < daysBack; i++) {
    rows.push(addDays(anchor, -i))
  }

  const cards = rows.filter((d) => {
    const ymd = dateToYmd(d)
    const tasks = eventsByDate[ymd] ?? []
    const refl = reflections[ymd]
    return tasks.length > 0 || !!refl
  })

  if (cards.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/80 bg-card/20 py-16 text-center">
        <p className="text-sm text-muted-foreground">
          최근 {daysBack}일 안에 일정이나 회고가 있는 날이 없습니다.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          <strong className="text-foreground">일</strong> 보기에서 빠른 추가를
          하거나, 오늘 탭에서 회고를 남겨 보세요.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {cards.map((d) => {
        const ymd = dateToYmd(d)
        const tasks = eventsByDate[ymd] ?? []
        const refl = reflections[ymd]
        const today = isToday(d)

        return (
          <article
            key={ymd}
            className={cn(
              "rounded-2xl border border-border/80 bg-card/40 p-4 transition-colors sm:p-5",
              today && "ring-1 ring-primary/35"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold tracking-tight sm:text-base">
                  {formatListCardTitle(d)}
                </h3>
                {today ? (
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[0.65rem] font-medium text-primary">
                    오늘
                  </span>
                ) : null}
              </div>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                className="h-8 text-xs"
                onClick={() => onOpenDay(d)}
              >
                일 보기
              </Button>
            </div>

            <div className="mt-3 space-y-1">
              {tasks.map((t) => (
                <CalendarTaskRow key={t.id} dateKey={ymd} task={t} />
              ))}
            </div>

            {refl ? (
              <p className="mt-3 border-t border-border/50 pt-3 text-sm leading-relaxed text-muted-foreground">
                {reflectionPreview(refl, 220)}
              </p>
            ) : null}
          </article>
        )
      })}

      <p className="py-6 text-center text-xs text-muted-foreground">
        일정·회고가 있는 날만 표시합니다. 빠른 추가는{" "}
        <strong className="text-foreground">일</strong> 보기에서 할 수 있어요.
      </p>
    </div>
  )
}

export function calendarTitleForView(
  view: "day" | "week" | "month" | "list",
  cursor: Date
): string {
  if (view === "month") {
    return formatMonthYear(cursor)
  }
  if (view === "week") {
    return formatWeekRange(startOfWeekSunday(cursor))
  }
  if (view === "day") {
    return formatDayLong(cursor)
  }
  return `타임라인 · ${formatMonthYear(cursor)}`
}
