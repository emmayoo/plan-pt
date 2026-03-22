import { dateToYmd } from "@/components/planner/template-defaults"

export { dateToYmd }

/** 로컬 자정 기준으로 복사 (비교·표시용) */
export function cloneLocalDate(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function addDays(d: Date, n: number): Date {
  const x = cloneLocalDate(d)
  x.setDate(x.getDate() + n)
  return x
}

export function addMonths(d: Date, n: number): Date {
  const x = cloneLocalDate(d)
  x.setMonth(x.getMonth() + n)
  return x
}

/** 일요일 시작 주간의 첫 날(일) */
export function startOfWeekSunday(d: Date): Date {
  const x = cloneLocalDate(d)
  const day = x.getDay()
  x.setDate(x.getDate() - day)
  return x
}

export function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

export function endOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0)
}

export function isSameYmd(a: Date, b: Date): boolean {
  return dateToYmd(a) === dateToYmd(b)
}

export function isToday(d: Date): boolean {
  return isSameYmd(d, new Date())
}

export function formatMonthYear(d: Date): string {
  return d.toLocaleDateString("ko-KR", { year: "numeric", month: "long" })
}

export function formatListCardTitle(d: Date): string {
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  })
}

export function formatDayLong(d: Date): string {
  return d.toLocaleDateString("ko-KR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export function formatWeekRange(weekStart: Date): string {
  const end = addDays(weekStart, 6)
  const y0 = weekStart.getFullYear()
  const y1 = end.getFullYear()
  const m0 = weekStart.getMonth()
  const m1 = end.getMonth()
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }
  const a = weekStart.toLocaleDateString("ko-KR", opts)
  const b = end.toLocaleDateString("ko-KR", opts)
  if (y0 === y1 && m0 === m1) {
    return `${weekStart.getFullYear()}년 ${weekStart.getMonth() + 1}월 ${weekStart.getDate()}일–${end.getDate()}일`
  }
  if (y0 === y1) {
    return `${y0}년 ${a} – ${b}`
  }
  return `${a} – ${b}`
}
