import type { TagItem } from "@/components/planner/types"

/** 목·템플릿이 참조하는 고정 id */
export const SEED_TAG_IDS = {
  coding: "tag-seed-coding",
  health: "tag-seed-health",
  reading: "tag-seed-reading",
  work: "tag-seed-work",
} as const

export function createSeedTags(): TagItem[] {
  return [
    {
      id: SEED_TAG_IDS.coding,
      name: "코딩",
      dotClass: "bg-blue-500",
    },
    {
      id: SEED_TAG_IDS.health,
      name: "건강",
      dotClass: "bg-emerald-500",
    },
    {
      id: SEED_TAG_IDS.reading,
      name: "독서",
      dotClass: "bg-violet-500",
    },
    {
      id: SEED_TAG_IDS.work,
      name: "업무",
      dotClass: "bg-amber-500",
    },
  ]
}
