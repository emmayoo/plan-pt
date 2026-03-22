"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export function ThemePreference() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = resolvedTheme === "dark"

  return (
    <Card className="border-border/80">
      <CardHeader>
        <CardTitle className="text-base">화면 테마</CardTitle>
        <CardDescription></CardDescription>
      </CardHeader>
      <CardContent>
        {!mounted ? (
          <p className="text-sm text-muted-foreground">불러오는 중…</p>
        ) : (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
            <div className="space-y-0.5">
              <Label htmlFor="theme-dark-toggle" className="text-sm font-medium">
                다크 모드
              </Label>
            </div>
            <Switch
              id="theme-dark-toggle"
              checked={isDark}
              onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
              aria-label="다크 모드"
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
