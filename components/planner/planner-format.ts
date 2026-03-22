import type { TaskStatus } from "./types"

export function formatHeaderDate(d: Date) {
  return d.toLocaleDateString("ko-KR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export function formatCountdown(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

export function statusLabel(status: TaskStatus) {
  switch (status) {
    case "pending":
      return "대기"
    case "in_progress":
      return "진행 중"
    case "done":
      return "완료"
    case "canceled":
      return "취소됨"
  }
}

export function statusPillClass(status: TaskStatus) {
  switch (status) {
    case "pending":
      return "bg-muted text-muted-foreground ring-1 ring-border"
    case "in_progress":
      return "bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30"
    case "done":
      return "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
    case "canceled":
      return "bg-destructive/15 text-red-300 ring-1 ring-destructive/30"
  }
}
