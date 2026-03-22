import type { Task } from "./types"

/** 오늘(현재 목록) 안에서 같은 templateId 끼리 묶어 진행 표시용 */
export function countByTemplateInList(tasks: Task[], templateId: string) {
  const subset = tasks.filter((t) => t.templateId === templateId)
  const done = subset.filter((t) => t.status === "done").length
  return { total: subset.length, done }
}
