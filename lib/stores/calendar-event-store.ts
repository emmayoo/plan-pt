import { create } from "zustand"
import { persist } from "zustand/middleware"

export type CalendarTaskStatus =
  | "pending"
  | "in_progress"
  | "done"
  | "canceled"

export type CalendarTask = {
  id: string
  title: string
  status: CalendarTaskStatus
  dotClass: string
}

export type CalendarEventStoreState = {
  eventsByDate: Record<string, CalendarTask[]>
  addTask: (dateKey: string, title: string, dotClass?: string) => void
  setTaskStatus: (
    dateKey: string,
    taskId: string,
    status: CalendarTaskStatus
  ) => void
  removeTask: (dateKey: string, taskId: string) => void
}

const defaultDot = "bg-primary"

export const useCalendarEventStore = create<CalendarEventStoreState>()(
  persist(
    (set) => ({
      eventsByDate: {},
      addTask: (dateKey, title, dotClass = defaultDot) => {
        const t = title.trim()
        if (!t) return
        set((s) => {
          const list = s.eventsByDate[dateKey] ?? []
          const next: CalendarTask = {
            id: crypto.randomUUID(),
            title: t,
            status: "pending",
            dotClass,
          }
          return {
            eventsByDate: { ...s.eventsByDate, [dateKey]: [...list, next] },
          }
        })
      },
      setTaskStatus: (dateKey, taskId, status) =>
        set((s) => {
          const list = s.eventsByDate[dateKey]
          if (!list) return s
          return {
            eventsByDate: {
              ...s.eventsByDate,
              [dateKey]: list.map((x) =>
                x.id === taskId ? { ...x, status } : x
              ),
            },
          }
        }),
      removeTask: (dateKey, taskId) =>
        set((s) => {
          const list = s.eventsByDate[dateKey]
          if (!list) return s
          const nextList = list.filter((x) => x.id !== taskId)
          const nextMap = { ...s.eventsByDate }
          if (nextList.length === 0) delete nextMap[dateKey]
          else nextMap[dateKey] = nextList
          return { eventsByDate: nextMap }
        }),
    }),
    {
      name: "plan-pt-calendar-events",
      partialize: (state) => ({ eventsByDate: state.eventsByDate }),
    }
  )
)
