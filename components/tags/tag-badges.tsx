"use client"

import { cn } from "@/lib/utils"
import { useTagStore } from "@/lib/stores/tag-store"

type TagBadgesProps = {
  tagIds?: string[]
  className?: string
  compact?: boolean
}

export function TagBadges({ tagIds, className, compact }: TagBadgesProps) {
  const tags = useTagStore((s) => s.tags)

  if (!tagIds?.length) {
    return <span className={cn("text-muted-foreground", className)}>—</span>
  }

  return (
    <div
      className={cn(
        "flex flex-wrap gap-1",
        compact && "max-w-[14rem]",
        className
      )}
    >
      {tagIds.map((id) => {
        const t = tags.find((x) => x.id === id)
        const name = t?.name ?? id.slice(0, 6)
        const dot = t?.dotClass ?? "bg-muted-foreground"
        return (
          <span
            key={id}
            className="inline-flex max-w-full items-center gap-1 rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[0.7rem] font-medium text-foreground"
            title={name}
          >
            <span
              className={cn("size-1.5 shrink-0 rounded-full", dot)}
              aria-hidden
            />
            <span className={cn("truncate", compact && "max-w-[5rem]")}>
              {name}
            </span>
          </span>
        )
      })}
    </div>
  )
}
