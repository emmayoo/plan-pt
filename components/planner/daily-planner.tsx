"use client"

import * as React from "react"
import type { DragEndEvent } from "@dnd-kit/core"
import { arrayMove } from "@dnd-kit/sortable"

import { Separator } from "@/components/ui/separator"
import { useTemplateStore } from "@/lib/stores/template-store"

import { EmptyPlanCard } from "./empty-plan-card"
import { mockInitialTasks, mockYesterdayTasks } from "./mock-data"
import { PlannerHeader } from "./planner-header"
import { PlannerTaskList } from "./planner-task-list"
import { ReflectionSection } from "./reflection-section"
import { mergeTodayPlanTasks, templateAppliesToDate } from "./template-schedule"
import { dateToYmd } from "./template-defaults"
import type { Task } from "./types"
import { usePlannerTimer } from "./use-planner-timer"

export type DailyPlannerProps = {
  /** 목 데모: 채워진 태스크 목록으로 시작 */
  initialWithDemoTasks?: boolean
}

export function DailyPlanner({ initialWithDemoTasks = false }: DailyPlannerProps) {
  const templates = useTemplateStore((s) => s.templates)

  const [tasks, setTasks] = React.useState<Task[]>(() =>
    initialWithDemoTasks ? mockInitialTasks : []
  )
  const [yesterdaySelected, setYesterdaySelected] = React.useState<Set<string>>(
    () => new Set(mockYesterdayTasks.map((y) => y.id))
  )
  const [templateQueue, setTemplateQueue] = React.useState<string[]>([])
  const [autoScheduleSelected, setAutoScheduleSelected] = React.useState<Set<string>>(
    () => new Set()
  )

  const {
    activeTimerTaskId,
    setActiveTimerTaskId,
    remainingSeconds,
    setRemainingSeconds,
    bumpTimerSession,
  } = usePlannerTimer()

  const [headerDate, setHeaderDate] = React.useState<Date | null>(null)
  const scheduleInitDone = React.useRef(false)

  React.useEffect(() => {
    setHeaderDate(new Date())
  }, [])

  const autoTemplatesToday = React.useMemo(() => {
    if (!headerDate) return []
    return templates.filter((t) => templateAppliesToDate(t, headerDate))
  }, [headerDate, templates])

  React.useEffect(() => {
    if (!headerDate || scheduleInitDone.current) return
    scheduleInitDone.current = true
    const applyingIds = new Set(autoTemplatesToday.map((t) => t.id))
    setAutoScheduleSelected(applyingIds)
    setYesterdaySelected((prev) => {
      const next = new Set(prev)
      for (const y of mockYesterdayTasks) {
        if (applyingIds.has(y.templateId)) next.delete(y.id)
      }
      return next
    })
  }, [headerDate, autoTemplatesToday])

  const templateQueueUnique = React.useMemo(
    () => [...new Set(templateQueue)],
    [templateQueue]
  )

  const taskIds = React.useMemo(() => tasks.map((t) => t.id), [tasks])

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setTasks((items) => {
      const oldIndex = items.findIndex((t) => t.id === active.id)
      const newIndex = items.findIndex((t) => t.id === over.id)
      if (oldIndex < 0 || newIndex < 0) return items
      return arrayMove(items, oldIndex, newIndex)
    })
  }

  function startTimerForTask(taskId: string, minutes: number) {
    setActiveTimerTaskId(taskId)
    setRemainingSeconds(Math.max(1, Math.round(minutes * 60)))
    bumpTimerSession()
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId && t.status !== "done" && t.status !== "canceled"
          ? { ...t, status: "in_progress" as const }
          : t
      )
    )
  }

  function completeTask(id: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "done" as const } : t))
    )
    setActiveTimerTaskId((cur) => (cur === id ? null : cur))
  }

  function cancelTask(id: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "canceled" as const } : t))
    )
    setActiveTimerTaskId((cur) => (cur === id ? null : cur))
  }

  function addTask() {
    const templateId = crypto.randomUUID()
    setTasks((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        templateId,
        title: "새 할 일",
        status: "pending",
        tagIds: undefined,
        categoryDotClass: "bg-zinc-400",
        durationMinutes: 30,
      },
    ])
  }

  function toggleAutoSchedule(templateId: string, checked: boolean) {
    setAutoScheduleSelected((prev) => {
      const next = new Set(prev)
      if (checked) next.add(templateId)
      else next.delete(templateId)
      return next
    })
  }

  const canGenerate = React.useMemo(() => {
    if (!headerDate) return false
    const merged = mergeTodayPlanTasks({
      date: headerDate,
      templates,
      autoSelectedTemplateIds: autoScheduleSelected,
      yesterdayItems: mockYesterdayTasks,
      yesterdaySelectedIds: yesterdaySelected,
      templateQueueUnique,
    })
    return merged.length > 0
  }, [
    headerDate,
    templates,
    autoScheduleSelected,
    yesterdaySelected,
    templateQueueUnique,
  ])

  function generateTodayPlan() {
    if (!headerDate) return
    const merged = mergeTodayPlanTasks({
      date: headerDate,
      templates,
      autoSelectedTemplateIds: autoScheduleSelected,
      yesterdayItems: mockYesterdayTasks,
      yesterdaySelectedIds: yesterdaySelected,
      templateQueueUnique,
    })
    if (merged.length === 0) return
    setTasks(merged)
    setTemplateQueue([])
  }

  function toggleYesterday(id: string, checked: boolean) {
    setYesterdaySelected((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function addTemplateToQueue(templateId: string) {
    if (templateQueue.includes(templateId)) return
    if (autoScheduleSelected.has(templateId)) return
    setTemplateQueue((q) => [...q, templateId])
  }

  function canManualAddTemplate(templateId: string) {
    return !autoScheduleSelected.has(templateId) && !templateQueue.includes(templateId)
  }

  const empty = tasks.length === 0

  const reflectionDateKey = React.useMemo(
    () => dateToYmd(headerDate ?? new Date()),
    [headerDate]
  )

  return (
    <>
      <PlannerHeader date={headerDate} />

      <main className="flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-8">
          {empty ? (
            <EmptyPlanCard
              referenceDate={headerDate}
              autoTemplatesToday={autoTemplatesToday}
              autoScheduleSelected={autoScheduleSelected}
              onToggleAutoSchedule={toggleAutoSchedule}
              yesterdayTasks={mockYesterdayTasks}
              templatesAll={templates}
              yesterdaySelected={yesterdaySelected}
              onToggleYesterday={toggleYesterday}
              templateQueueLength={templateQueueUnique.length}
              onAddTemplate={addTemplateToQueue}
              canManualAddTemplate={canManualAddTemplate}
              canGenerate={canGenerate}
              onGenerate={generateTodayPlan}
            />
          ) : (
            <PlannerTaskList
              tasks={tasks}
              taskIds={taskIds}
              activeTimerTaskId={activeTimerTaskId}
              remainingSeconds={remainingSeconds}
              onDragEnd={handleDragEnd}
              onAddTask={addTask}
              onCompleteTask={completeTask}
              onCancelTask={cancelTask}
              onStartTimer={startTimerForTask}
            />
          )}

          <Separator className="bg-border/80" />

          <ReflectionSection dateKey={reflectionDateKey} />
        </div>
      </main>
    </>
  )
}
