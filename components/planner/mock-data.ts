import type { Task, TemplateItem, YesterdayItem } from "./types"
import { SEED_TAG_IDS } from "@/lib/tags/seed-tags"

export const mockTemplates: TemplateItem[] = [
  {
    id: "t1",
    name: "코딩 테스트",
    dotClass: "bg-blue-500",
    tagIds: [SEED_TAG_IDS.coding],
    durationMinutes: 45,
    isDaily: false,
    daysOfWeek: [1, 2, 3, 4, 5],
  },
  {
    id: "t2",
    name: "러닝",
    dotClass: "bg-emerald-500",
    tagIds: [SEED_TAG_IDS.health],
    durationMinutes: 30,
    isDaily: true,
    daysOfWeek: [],
  },
  {
    id: "t3",
    name: "독서",
    dotClass: "bg-violet-500",
    tagIds: [SEED_TAG_IDS.reading],
    durationMinutes: 25,
    isDaily: false,
    daysOfWeek: [0, 6],
  },
]

/** 어제 할 일은 각각 줄기(templateId)를 가짐 — 복제 시 동일 id로 이어짐 */
export const mockYesterdayTasks: YesterdayItem[] = [
  {
    id: "y1",
    templateId: "t1",
    title: "코딩 테스트 풀기",
    tagIds: [SEED_TAG_IDS.coding],
    categoryDotClass: "bg-blue-500",
  },
  {
    id: "y2",
    templateId: "t2",
    title: "러닝하기",
    tagIds: [SEED_TAG_IDS.health],
    categoryDotClass: "bg-emerald-500",
  },
  {
    id: "y3",
    templateId: "t3",
    title: "책 읽기",
    tagIds: [SEED_TAG_IDS.reading],
    categoryDotClass: "bg-violet-500",
  },
]

const demoTemplateCoding = "demo-tpl-coding"
const demoTemplateWork = "demo-tpl-work"

/** Optional: pre-filled list to demo the main task UI without going through empty state */
export const mockInitialTasks: Task[] = [
  {
    id: "demo-1",
    templateId: demoTemplateCoding,
    title: "집중 작업",
    status: "in_progress",
    tagIds: [SEED_TAG_IDS.coding],
    categoryDotClass: "bg-blue-500",
    durationMinutes: 90,
  },
  {
    id: "demo-2",
    templateId: demoTemplateWork,
    title: "팀 싱크",
    status: "pending",
    tagIds: [SEED_TAG_IDS.work],
    categoryDotClass: "bg-amber-500",
    durationMinutes: 30,
  },
  {
    id: "demo-3",
    templateId: demoTemplateCoding,
    title: "코드 리뷰",
    status: "done",
    tagIds: [SEED_TAG_IDS.coding],
    categoryDotClass: "bg-blue-500",
    durationMinutes: 20,
  },
]
