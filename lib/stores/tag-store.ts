import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { TagItem } from "@/components/planner/types"
import { TEMPLATE_DOT_PRESETS } from "@/components/templates/template-color-presets"
import { createSeedTags } from "@/lib/tags/seed-tags"
import { normalizeTagDisplay, normalizeTagKey } from "@/lib/tags/tag-utils"

export type TagStoreState = {
  tags: TagItem[]
  /** 이름 정규화 기준으로 없으면 생성, 있으면 기존 반환 */
  ensureTag: (rawName: string) => TagItem
  updateTag: (id: string, patch: Partial<Pick<TagItem, "name" | "dotClass">>) => void
  removeTag: (id: string) => void
  getTag: (id: string) => TagItem | undefined
}

function nextDefaultDotClass(existingCount: number): string {
  const presets = TEMPLATE_DOT_PRESETS
  return presets[existingCount % presets.length].className
}

export const useTagStore = create<TagStoreState>()(
  persist(
    (set, get) => ({
      tags: createSeedTags(),
      getTag: (id) => get().tags.find((t) => t.id === id),
      ensureTag: (rawName) => {
        const name = normalizeTagDisplay(rawName)
        if (!name) {
          throw new Error("ensureTag: 빈 이름")
        }
        const key = normalizeTagKey(name)
        const found = get().tags.find(
          (t) => normalizeTagKey(t.name) === key
        )
        if (found) return found
        const tag: TagItem = {
          id: crypto.randomUUID(),
          name,
          dotClass: nextDefaultDotClass(get().tags.length),
        }
        set((s) => ({ tags: [...s.tags, tag] }))
        return tag
      },
      updateTag: (id, patch) =>
        set((s) => ({
          tags: s.tags.map((t) => {
            if (t.id !== id) return t
            const nextName =
              patch.name !== undefined
                ? normalizeTagDisplay(patch.name)
                : t.name
            return {
              ...t,
              ...patch,
              name: nextName || t.name,
            }
          }),
        })),
      removeTag: (id) =>
        set((s) => ({
          tags: s.tags.filter((t) => t.id !== id),
        })),
    }),
    {
      name: "plan-pt-tags",
      partialize: (state) => ({ tags: state.tags }),
      merge: (persistedState, current) => {
        const p = persistedState as Partial<Pick<TagStoreState, "tags">> | null
        const persistedTags = p?.tags
        const nextTags =
          Array.isArray(persistedTags) && persistedTags.length > 0
            ? persistedTags
            : current.tags
        return { ...current, tags: nextTags }
      },
    }
  )
)
