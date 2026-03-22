import type { Task, TemplateItem, YesterdayItem } from "./types"
import {
  dateInTemplatePeriod,
  resolveTemplate,
} from "./template-defaults"

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"] as const

export { periodSummary } from "./template-defaults"

export function templateAppliesToDate(tpl: TemplateItem, d: Date): boolean {
  if (!dateInTemplatePeriod(d, tpl)) return false
  const r = resolveTemplate(tpl)
  if (r.isDaily) return true
  return r.daysOfWeek.includes(d.getDay())
}

/** 카드에 보여 줄 짧은 문구 */
export function scheduleSummary(tpl: TemplateItem): string {
  const r = resolveTemplate(tpl)
  const p = (() => {
    if (!tpl.validFrom && !tpl.validUntil) return null
    if (tpl.validFrom && tpl.validUntil)
      return `${tpl.validFrom.replaceAll("-", ".")}~${tpl.validUntil.replaceAll("-", ".")}`
    if (tpl.validFrom) return `${tpl.validFrom.replaceAll("-", ".")}~`
    return `~${tpl.validUntil!.replaceAll("-", ".")}`
  })()
  let sched: string
  if (r.isDaily) sched = "매일"
  else if (r.daysOfWeek.length === 0) sched = "자동 없음 · 수동/어제만"
  else {
    const sorted = [...r.daysOfWeek].sort((a, b) => a - b)
    sched = sorted.map((i) => DAY_LABELS[i]).join("·")
  }
  return p ? `${sched} · ${p}` : sched
}

export function taskFromTemplateCatalog(
  tpl: TemplateItem,
  titleOverride?: string
): Task {
  const r = resolveTemplate(tpl)
  return {
    id: crypto.randomUUID(),
    templateId: tpl.id,
    title: titleOverride ?? tpl.name,
    status: "pending",
    tagIds: tpl.tagIds ? [...tpl.tagIds] : undefined,
    categoryDotClass: r.dotClass,
    durationMinutes: r.durationMinutes,
  }
}

function taskFromYesterday(y: YesterdayItem): Task {
  return {
    id: crypto.randomUUID(),
    templateId: y.templateId,
    title: y.title,
    status: "pending",
    tagIds: y.tagIds ? [...y.tagIds] : undefined,
    categoryDotClass: y.categoryDotClass,
    durationMinutes: 45,
  }
}

/**
 * 같은 templateId는 하루에 한 줄만. 우선순위: 어제 선택 → 수동 큐 → 오늘 자동 제안.
 * 목록 순서는 카탈로그 템플릿 순서를 따름.
 */
export function mergeTodayPlanTasks(params: {
  date: Date
  templates: TemplateItem[]
  autoSelectedTemplateIds: Set<string>
  yesterdayItems: YesterdayItem[]
  yesterdaySelectedIds: Set<string>
  /** 중복 제거된 큐 */
  templateQueueUnique: string[]
}): Task[] {
  const {
    date,
    templates,
    autoSelectedTemplateIds,
    yesterdayItems,
    yesterdaySelectedIds,
  } = params
  const byTemplateId = new Map<string, Task>()

  for (const y of yesterdayItems) {
    if (!yesterdaySelectedIds.has(y.id)) continue
    byTemplateId.set(y.templateId, taskFromYesterday(y))
  }

  for (const tid of params.templateQueueUnique) {
    if (byTemplateId.has(tid)) continue
    const tpl = templates.find((t) => t.id === tid)
    if (tpl) byTemplateId.set(tid, taskFromTemplateCatalog(tpl))
  }

  for (const tid of autoSelectedTemplateIds) {
    if (byTemplateId.has(tid)) continue
    const tpl = templates.find((t) => t.id === tid)
    if (tpl && templateAppliesToDate(tpl, date)) {
      byTemplateId.set(tid, taskFromTemplateCatalog(tpl))
    }
  }

  const catalogOrder = templates.map((t) => t.id).filter((id) => byTemplateId.has(id))
  const rest = [...byTemplateId.keys()].filter((id) => !catalogOrder.includes(id))
  return [...catalogOrder, ...rest].map((id) => byTemplateId.get(id)!)
}
