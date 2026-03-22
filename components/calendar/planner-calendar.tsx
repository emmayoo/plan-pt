"use client"

import * as React from "react"
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Square,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import {
  addDays,
  addMonths,
  startOfWeekSunday,
} from "./calendar-date"
import {
  CalendarDayView,
  CalendarListView,
  CalendarMonthGrid,
  CalendarWeekView,
  calendarTitleForView,
} from "./calendar-views"

type CalendarView = "day" | "week" | "month" | "list"

const VIEW_TABS: {
  id: CalendarView
  label: string
  icon: typeof LayoutGrid
}[] = [
  { id: "day", label: "일", icon: Square },
  { id: "week", label: "주", icon: LayoutGrid },
  { id: "month", label: "월", icon: CalendarDays },
  { id: "list", label: "리스트", icon: List },
]

export function PlannerCalendar() {
  const [view, setView] = React.useState<CalendarView>("month")
  const [cursor, setCursor] = React.useState(() => new Date())

  const weekStart = React.useMemo(
    () => startOfWeekSunday(cursor),
    [cursor]
  )

  function goToday() {
    setCursor(new Date())
  }

  function goPrev() {
    if (view === "month") setCursor((c) => addMonths(c, -1))
    else if (view === "week") setCursor((c) => addDays(c, -7))
    else if (view === "day") setCursor((c) => addDays(c, -1))
    else setCursor((c) => addMonths(c, -1))
  }

  function goNext() {
    if (view === "month") setCursor((c) => addMonths(c, 1))
    else if (view === "week") setCursor((c) => addDays(c, 7))
    else if (view === "day") setCursor((c) => addDays(c, 1))
    else setCursor((c) => addMonths(c, 1))
  }

  function openDay(d: Date) {
    setCursor(d)
    setView("day")
  }

  const viewRef = React.useRef(view)
  viewRef.current = view

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.isContentEditable)
      ) {
        return
      }
      const v = viewRef.current
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        setCursor((c) => {
          if (v === "month") return addMonths(c, -1)
          if (v === "week") return addDays(c, -7)
          if (v === "day") return addDays(c, -1)
          return addMonths(c, -1)
        })
      }
      if (e.key === "ArrowRight") {
        e.preventDefault()
        setCursor((c) => {
          if (v === "month") return addMonths(c, 1)
          if (v === "week") return addDays(c, 7)
          if (v === "day") return addDays(c, 1)
          return addMonths(c, 1)
        })
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const title = calendarTitleForView(view, cursor)

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/85 px-4 py-4 backdrop-blur-md md:px-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground">
                캘린더
              </p>
              <h1 className="text-lg font-semibold tracking-tight md:text-xl">
                {title}
              </h1>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 rounded-xl border border-border/80 bg-muted/30 p-1"
              role="tablist"
              aria-label="캘린더 보기"
            >
              {VIEW_TABS.map(({ id, label, icon: Icon }) => {
                const active = view === id
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setView(id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all sm:text-sm",
                      active
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="size-3.5 opacity-80" />
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="shrink-0"
                onClick={goPrev}
                aria-label="이전"
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="shrink-0"
                onClick={goNext}
                aria-label="다음"
              >
                <ChevronRight className="size-4" />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="ml-1"
                onClick={goToday}
              >
                오늘
              </Button>
            </div>
            <p className="text-[0.7rem] text-muted-foreground">
              키보드:{" "}
              <kbd className="rounded border border-border/80 bg-muted/50 px-1 font-mono text-[0.65rem]">
                ←
              </kbd>{" "}
              <kbd className="rounded border border-border/80 bg-muted/50 px-1 font-mono text-[0.65rem]">
                →
              </kbd>{" "}
              이전·다음 기간
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {view === "month" ? (
            <CalendarMonthGrid cursor={cursor} onPickDay={openDay} />
          ) : null}
          {view === "week" ? (
            <CalendarWeekView
              weekStart={weekStart}
              onSelectDay={openDay}
            />
          ) : null}
          {view === "day" ? <CalendarDayView day={cursor} /> : null}
          {view === "list" ? (
            <CalendarListView
              anchor={cursor}
              onOpenDay={openDay}
            />
          ) : null}
        </div>
      </main>
    </>
  )
}
