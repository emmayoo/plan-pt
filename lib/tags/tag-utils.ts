/** 표시용: 앞뒤 공백 제거, 연속 공백 하나로 */
export function normalizeTagDisplay(raw: string): string {
  return raw.trim().replace(/\s+/g, " ")
}

/** 비교·중복 검사용 */
export function normalizeTagKey(raw: string): string {
  return normalizeTagDisplay(raw).toLowerCase()
}

export function tagMatchesQuery(tagName: string, query: string): boolean {
  const q = normalizeTagKey(query)
  if (!q) return true
  return normalizeTagKey(tagName).includes(q)
}
