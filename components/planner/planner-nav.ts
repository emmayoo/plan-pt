import { CalendarDays, FileText, LayoutGrid, Settings } from "lucide-react"

export const PLANNER_NAV = [
  { id: "today", label: "오늘", icon: LayoutGrid, href: "/" },
  { id: "calendar", label: "캘린더", icon: CalendarDays, href: "/calendar" },
  { id: "template", label: "템플릿", icon: FileText, href: "/templates" },
  { id: "settings", label: "설정", icon: Settings, href: "/settings" },
] as const

export type PlannerNavItem = (typeof PLANNER_NAV)[number]

export function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}
