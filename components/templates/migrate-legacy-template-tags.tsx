"use client"

import * as React from "react"

import type { TemplateItem } from "@/components/planner/types"
import { useTagStore } from "@/lib/stores/tag-store"
import { useTemplateStore } from "@/lib/stores/template-store"

type LegacyTemplate = TemplateItem & { category?: string }

/**
 * 예전 `category` 문자열만 있던 템플릿을 태그 마스터로 옮깁니다. 한 번만 실행됩니다.
 */
export function MigrateLegacyTemplateTags() {
  const ran = React.useRef(false)

  React.useEffect(() => {
    if (ran.current) return
    ran.current = true

    const templates = useTemplateStore.getState().templates
    const ensureTag = useTagStore.getState().ensureTag
    const replaceTemplate = useTemplateStore.getState().replaceTemplate

    for (const t of templates) {
      const L = t as LegacyTemplate
      const cat = L.category?.trim()
      if (!cat) continue
      if (L.tagIds && L.tagIds.length > 0) continue

      try {
        const tag = ensureTag(cat)
        const { category: _drop, ...rest } = L
        void _drop
        replaceTemplate({
          ...rest,
          tagIds: [tag.id],
        })
      } catch {
        /* noop */
      }
    }
  }, [])

  return null
}
