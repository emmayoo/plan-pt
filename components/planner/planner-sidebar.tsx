"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

import { ThemeToggle } from "@/components/theme-toggle"

import { PLANNER_NAV, isNavActive } from "./planner-nav"

type PlannerSidebarProps = {
  collapsed: boolean
  onToggleCollapsed: () => void
}

export function PlannerSidebar({ collapsed, onToggleCollapsed }: PlannerSidebarProps) {
  const pathname = usePathname() ?? "/"

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-screen shrink-0 flex-col border-r border-border/80 bg-card/40 backdrop-blur-sm transition-[width] duration-200",
        collapsed ? "w-[72px]" : "w-56"
      )}
    >
      <div className="flex h-14 items-center justify-between gap-2 border-b border-border/80 px-3">
        {!collapsed ? (
          <Link
            href="/"
            className="truncate text-sm font-semibold tracking-tight hover:text-foreground"
          >
            플랜
          </Link>
        ) : (
          <Link href="/" className="sr-only">
            플랜 홈
          </Link>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="shrink-0"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "사이드바 펼치기" : "사이드바 접기"}
        >
          {collapsed ? (
            <ChevronRight className="size-4" />
          ) : (
            <ChevronLeft className="size-4" />
          )}
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <nav className="flex flex-col gap-0.5 p-2">
          {PLANNER_NAV.map((item) => {
            const Icon = item.icon
            const active = isNavActive(pathname, item.href)
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  collapsed && "justify-center px-0"
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="size-4 shrink-0 opacity-90" />
                {!collapsed ? item.label : null}
              </Link>
            )
          })}
        </nav>
      </ScrollArea>
    </aside>
  )
}
