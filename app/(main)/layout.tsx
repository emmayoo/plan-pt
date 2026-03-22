import type { ReactNode } from "react"

import { PlannerShell } from "@/components/planner/planner-shell"

export default function MainLayout({ children }: { children: ReactNode }) {
  return <PlannerShell>{children}</PlannerShell>
}
