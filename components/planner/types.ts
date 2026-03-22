export type TaskStatus = "pending" | "in_progress" | "done" | "canceled"

/** 태그 마스터(노션 멀티셀렉트와 유사). 템플릿·할 일에서 id로 참조 */
export type TagItem = {
  id: string
  name: string
  /** 목 점 색 — Tailwind bg 클래스 */
  dotClass: string
}

export type Task = {
  id: string
  /** Same template groups all instances (습관·반복 추적의 기준). 제목과 무관. */
  templateId: string
  title: string
  status: TaskStatus
  /** 태그 마스터 id 목록 */
  tagIds?: string[]
  /** Tailwind bg — 줄기(템플릿) 기본 색, 태그 점과 별개 */
  categoryDotClass?: string
  durationMinutes?: number
  /** 소프트 삭제 시각 (ISO). 없으면 활성 */
  deletedAt?: string | null
}

export type YesterdayItem = {
  id: string
  /** 어제 인스턴스가 속한 줄기; 복제 시 그대로 넘김 */
  templateId: string
  title: string
  tagIds?: string[]
  categoryDotClass?: string
}

/**
 * 필수: id, name(제목)만.
 * 나머지는 생략 시 resolveTemplate / TEMPLATE_DEFAULTS로 채움.
 */
export type TemplateItem = {
  id: string
  name: string
  /** 태그 마스터 id (다중). 예: 운동, 축구, 직장인 */
  tagIds?: string[]
  dotClass?: string
  durationMinutes?: number
  /** 생략 시 false + 평일 등 기본 요일 */
  isDaily?: boolean
  /** 매일이 아닐 때만 의미. 생략 시 평일 기본 */
  daysOfWeek?: number[]
  /** yyyy-mm-dd 포함, 생략 시 시작 제한 없음 */
  validFrom?: string
  /** yyyy-mm-dd 포함, 생략 시 끝 제한 없음 */
  validUntil?: string
}
