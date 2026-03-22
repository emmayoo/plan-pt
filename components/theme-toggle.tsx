"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

type ThemeToggleProps = {
  /** 접힌 사이드바: 스위치만 */
  collapsed?: boolean
  className?: string
}

export function ThemeToggle({ collapsed, className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = resolvedTheme === "dark"

  return (
    <div
      className={cn(
        "flex items-center gap-3",
        collapsed ? "justify-center" : "justify-between px-0.5",
        className
      )}
    >
      {!collapsed ? (
        <span className="text-sm font-medium text-foreground">다크 모드</span>
      ) : null}
      <Switch
        checked={mounted ? isDark : false}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
        disabled={!mounted}
        size={collapsed ? "sm" : "default"}
        aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
        title={collapsed ? "다크 모드" : undefined}
      />
    </div>
  )
}
