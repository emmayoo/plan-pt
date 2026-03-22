import { TEMPLATE_DEFAULTS } from "@/components/planner/template-defaults"
import type { TemplateItem } from "@/components/planner/types"

export type TemplateFormState = {
  name: string
  tagIds: string[]
  /** 빈 문자열이면 저장 시 생략(기본 색) */
  dotClass: string
  /** 빈 문자열이면 저장 시 생략(기본 30분) */
  durationMinutes: string
  isDaily: boolean
  daysOfWeek: number[]
  validFrom: string
  validUntil: string
}

export function emptyCreateFormState(): TemplateFormState {
  return {
    name: "",
    tagIds: [],
    dotClass: "",
    durationMinutes: "",
    isDaily: false,
    daysOfWeek: [...TEMPLATE_DEFAULTS.daysOfWeek],
    validFrom: "",
    validUntil: "",
  }
}

export function templateToFormState(t: TemplateItem): TemplateFormState {
  return {
    name: t.name,
    tagIds: t.tagIds ? [...t.tagIds] : [],
    dotClass: t.dotClass ?? "",
    durationMinutes:
      t.durationMinutes != null ? String(t.durationMinutes) : "",
    isDaily: t.isDaily === true,
    daysOfWeek:
      t.isDaily === true
        ? []
        : t.daysOfWeek !== undefined
          ? [...t.daysOfWeek]
          : [...TEMPLATE_DEFAULTS.daysOfWeek],
    validFrom: t.validFrom ?? "",
    validUntil: t.validUntil ?? "",
  }
}

function sameSortedDays(a: number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false
  const sa = [...a].sort((x, y) => x - y).join(",")
  const sb = [...b].sort((x, y) => x - y).join(",")
  return sa === sb
}

/** 저장 시 기본값과 동일한 필드는 키를 생략 */
export function sparseTemplateFromForm(
  id: string,
  f: TemplateFormState
): TemplateItem {
  const t: TemplateItem = { id, name: f.name.trim() }
  if (f.tagIds.length > 0) t.tagIds = [...f.tagIds]
  if (f.dotClass.trim()) t.dotClass = f.dotClass.trim()

  const dm = f.durationMinutes.trim()
  if (dm) {
    const n = Number.parseInt(dm, 10)
    if (Number.isFinite(n) && n > 0) t.durationMinutes = n
  }

  if (f.isDaily) {
    t.isDaily = true
  } else if (f.daysOfWeek.length === 0) {
    t.daysOfWeek = []
  } else if (!sameSortedDays(f.daysOfWeek, TEMPLATE_DEFAULTS.daysOfWeek)) {
    t.daysOfWeek = [...f.daysOfWeek].sort((a, b) => a - b)
  }

  const vf = f.validFrom.trim()
  const vu = f.validUntil.trim()
  if (vf) t.validFrom = vf
  if (vu) t.validUntil = vu
  return t
}

export function validateTemplateForm(f: TemplateFormState): string | null {
  if (!f.name.trim()) return "제목을 입력해 주세요."
  const dm = f.durationMinutes.trim()
  if (dm) {
    const n = Number.parseInt(dm, 10)
    if (!Number.isFinite(n) || n <= 0) {
      return "예상 시간(분)은 1 이상의 숫자로 입력해 주세요."
    }
  }
  if (
    f.validFrom.trim() &&
    f.validUntil.trim() &&
    f.validFrom > f.validUntil
  ) {
    return "종료일은 시작일 이후여야 합니다."
  }
  return null
}
