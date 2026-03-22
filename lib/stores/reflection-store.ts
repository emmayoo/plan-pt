import { create } from "zustand"
import { persist } from "zustand/middleware"

export type ReflectionStoreState = {
  /** 키: yyyy-mm-dd (로컬 날짜) */
  byDate: Record<string, string>
  setReflectionForDate: (dateKey: string, text: string) => void
}

export const useReflectionStore = create<ReflectionStoreState>()(
  persist(
    (set) => ({
      byDate: {},
      setReflectionForDate: (dateKey, text) =>
        set((s) => {
          const next = { ...s.byDate }
          const trimmed = text.trim()
          if (!trimmed) {
            delete next[dateKey]
          } else {
            next[dateKey] = text
          }
          return { byDate: next }
        }),
    }),
    {
      name: "plan-pt-reflections",
      partialize: (state) => ({ byDate: state.byDate }),
    }
  )
)
