import { create } from "zustand"
import { persist } from "zustand/middleware"

import { mockTemplates } from "@/components/planner/mock-data"
import type { TemplateItem } from "@/components/planner/types"

type TemplateStoreState = {
  templates: TemplateItem[]
  addTemplate: (item: TemplateItem) => string
  replaceTemplate: (item: TemplateItem) => void
  updateTemplate: (id: string, patch: Partial<TemplateItem>) => void
  removeTemplate: (id: string) => void
  /** 태그 삭제 시 모든 템플릿에서 해당 id 제거 */
  stripTagIdFromAllTemplates: (tagId: string) => void
}

export const useTemplateStore = create<TemplateStoreState>()(
  persist(
    (set) => ({
      templates: mockTemplates,
      addTemplate: (item) => {
        set((s) => ({ templates: [...s.templates, item] }))
        return item.id
      },
      replaceTemplate: (item) =>
        set((s) => ({
          templates: s.templates.map((t) => (t.id === item.id ? item : t)),
        })),
      updateTemplate: (id, patch) =>
        set((s) => ({
          templates: s.templates.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),
      removeTemplate: (id) =>
        set((s) => ({
          templates: s.templates.filter((t) => t.id !== id),
        })),
      stripTagIdFromAllTemplates: (tagId) =>
        set((s) => ({
          templates: s.templates.map((t) => {
            const ids = t.tagIds?.filter((x) => x !== tagId)
            const next: TemplateItem = { ...t }
            if (!ids?.length) delete next.tagIds
            else next.tagIds = ids
            return next
          }),
        })),
    }),
    {
      name: "plan-pt-templates",
      partialize: (state) => ({ templates: state.templates }),
    }
  )
)
