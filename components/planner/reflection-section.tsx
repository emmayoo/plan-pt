"use client"

import * as React from "react"

import { Textarea } from "@/components/ui/textarea"
import {
  useReflectionStore,
  type ReflectionStoreState,
} from "@/lib/stores/reflection-store"

const SAVE_DEBOUNCE_MS = 450

type ReflectionSectionProps = {
  /** 이 날짜(yyyy-mm-dd)에 묶어서 저장합니다. 플래너 헤더와 같은 날을 쓰세요. */
  dateKey: string
}

export function ReflectionSection({ dateKey }: ReflectionSectionProps) {
  const setReflectionForDate = useReflectionStore(
    (s: ReflectionStoreState) => s.setReflectionForDate
  )

  const [text, setText] = React.useState("")
  const [saveState, setSaveState] = React.useState<"idle" | "saving" | "saved">("idle")
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const saveStateTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const loadFromStore = React.useCallback(() => {
    const raw = useReflectionStore.getState().byDate[dateKey] ?? ""
    setText(raw)
  }, [dateKey])

  React.useEffect(() => {
    loadFromStore()
  }, [loadFromStore])

  React.useEffect(() => {
    return useReflectionStore.persist.onFinishHydration(() => {
      loadFromStore()
    })
  }, [loadFromStore])

  React.useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      if (saveStateTimerRef.current) clearTimeout(saveStateTimerRef.current)
    }
  }, [])

  function persistNow(value: string) {
    setReflectionForDate(dateKey, value)
    setSaveState("saved")
    if (saveStateTimerRef.current) clearTimeout(saveStateTimerRef.current)
    saveStateTimerRef.current = setTimeout(() => {
      setSaveState("idle")
      saveStateTimerRef.current = null
    }, 2000)
  }

  function schedulePersist(value: string) {
    setSaveState("saving")
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      debounceRef.current = null
      persistNow(value)
    }, SAVE_DEBOUNCE_MS)
  }

  function flushPending() {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
      debounceRef.current = null
    }
  }

  return (
    <section className="space-y-3 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">오늘의 돌아보기</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            할 일을 만들지 않아도 괜찮아요. 오늘 기분이나 &quot;아무것도 안 했다&quot;
            같은 짧은 메모만 남겨도 저장됩니다.
          </p>
        </div>
        <p className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
          {saveState === "saving" ? "저장 중…" : null}
          {saveState === "saved" ? "저장됨" : null}
        </p>
      </div>
      <Textarea
        placeholder="예: 오늘은 아무것도 못 했다… 내일은 조금만 해보자 / 그냥 쉬었다…"
        value={text}
        onChange={(e) => {
          const v = e.target.value
          setText(v)
          schedulePersist(v)
        }}
        onBlur={(e) => {
          flushPending()
          persistNow(e.target.value)
        }}
        className="min-h-[120px] resize-y bg-card/50 text-[0.95rem] leading-relaxed"
      />
    </section>
  )
}
