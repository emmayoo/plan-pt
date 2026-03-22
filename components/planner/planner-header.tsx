"use client"

import { formatHeaderDate } from "./planner-format"

type PlannerHeaderProps = {
  date: Date | null
}

export function PlannerHeader({ date }: PlannerHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border/80 bg-background/80 px-6 backdrop-blur-md">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          오늘
        </p>
        <h1 className="text-lg font-semibold tracking-tight md:text-xl">
          {date ? formatHeaderDate(date) : "\u00a0"}
        </h1>
      </div>
    </header>
  )
}
