import type { TemplateItem } from "./types"

/** 저장 생략 시 스케줄·표시에 쓰는 기본값 (제목 제외 optional) */
export const TEMPLATE_DEFAULTS = {
  dotClass: "bg-blue-500",
  durationMinutes: 30,
  isDaily: false,
  daysOfWeek: [] as number[],
} as const

export type ResolvedTemplate = TemplateItem & {
  dotClass: string
  durationMinutes: number
  isDaily: boolean
  daysOfWeek: number[]
}

/**
 * daysOfWeek: undefined → 평일 기본, [] → 자동 제안 없음(수동/어제만)
 */
export function resolveTemplate(tpl: TemplateItem): ResolvedTemplate {
  const isDaily = tpl.isDaily ?? TEMPLATE_DEFAULTS.isDaily
  let days: number[]
  if (isDaily) {
    days = []
  } else if (tpl.daysOfWeek !== undefined) {
    days = [...tpl.daysOfWeek]
  } else {
    days = [...TEMPLATE_DEFAULTS.daysOfWeek]
  }

  return {
    ...tpl,
    dotClass: tpl.dotClass ?? TEMPLATE_DEFAULTS.dotClass,
    durationMinutes: tpl.durationMinutes ?? TEMPLATE_DEFAULTS.durationMinutes,
    isDaily,
    daysOfWeek: days,
  }
}

/** yyyy-mm-dd (로컬) */
export function dateToYmd(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function dateInTemplatePeriod(d: Date, tpl: TemplateItem): boolean {
  const ymd = dateToYmd(d)
  if (tpl.validFrom && ymd < tpl.validFrom) return false
  if (tpl.validUntil && ymd > tpl.validUntil) return false
  return true
}

export function periodSummary(tpl: TemplateItem): string | null {
  if (!tpl.validFrom && !tpl.validUntil) return null
  const fmt = (s: string) => s.replaceAll("-", ".")
  if (tpl.validFrom && tpl.validUntil)
    return `${fmt(tpl.validFrom)} ~ ${fmt(tpl.validUntil)}`
  if (tpl.validFrom) return `${fmt(tpl.validFrom)}부터`
  return `${fmt(tpl.validUntil!)}까지`
}
