"use client"

import * as React from "react"

export function usePlannerTimer() {
  const [activeTimerTaskId, setActiveTimerTaskId] = React.useState<string | null>(null)
  const [remainingSeconds, setRemainingSeconds] = React.useState(0)
  const [timerSession, setTimerSession] = React.useState(0)

  const bumpTimerSession = React.useCallback(() => {
    setTimerSession((s) => s + 1)
  }, [])

  React.useEffect(() => {
    if (!activeTimerTaskId) return
    const id = window.setInterval(() => {
      setRemainingSeconds((s) => (s <= 1 ? 0 : s - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [activeTimerTaskId, timerSession])

  React.useEffect(() => {
    if (remainingSeconds === 0 && activeTimerTaskId) {
      setActiveTimerTaskId(null)
    }
  }, [remainingSeconds, activeTimerTaskId])

  return {
    activeTimerTaskId,
    setActiveTimerTaskId,
    remainingSeconds,
    setRemainingSeconds,
    bumpTimerSession,
  }
}
