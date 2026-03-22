"use client"

import * as React from "react"
import Link from "next/link"
import { X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useTagStore } from "@/lib/stores/tag-store"
import { tagMatchesQuery } from "@/lib/tags/tag-utils"

type NotionTagInputProps = {
  id?: string
  label?: string
  /** 선택된 태그 id */
  value: string[]
  onChange: (tagIds: string[]) => void
}

export function NotionTagInput({
  id,
  label = "태그",
  value,
  onChange,
}: NotionTagInputProps) {
  const tags = useTagStore((s) => s.tags)
  const ensureTag = useTagStore((s) => s.ensureTag)

  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const [highlight, setHighlight] = React.useState(0)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const selectedSet = React.useMemo(() => new Set(value), [value])

  const suggestions = React.useMemo(() => {
    const pool = tags.filter((t) => !selectedSet.has(t.id))
    const filtered = query.trim()
      ? pool.filter((t) => tagMatchesQuery(t.name, query))
      : pool
    return filtered.slice(0, 8)
  }, [tags, selectedSet, query])

  const showCreateRow =
    query.trim().length > 0 &&
    !suggestions.some(
      (t) => t.name.trim().toLowerCase() === query.trim().toLowerCase()
    )

  type Row =
    | { kind: "tag"; tag: (typeof suggestions)[number] }
    | { kind: "create"; name: string }

  const rows: Row[] = React.useMemo(() => {
    const r: Row[] = suggestions.map((tag) => ({ kind: "tag", tag }))
    if (showCreateRow) r.push({ kind: "create", name: query.trim() })
    return r
  }, [suggestions, showCreateRow, query])

  React.useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onDoc)
    return () => document.removeEventListener("mousedown", onDoc)
  }, [])

  React.useEffect(() => {
    setHighlight(0)
  }, [query, open, suggestions.length, showCreateRow])

  function addTagId(idToAdd: string) {
    if (selectedSet.has(idToAdd)) return
    onChange([...value, idToAdd])
    setQuery("")
    setOpen(true)
    inputRef.current?.focus()
  }

  function removeTagId(idToRemove: string) {
    onChange(value.filter((x) => x !== idToRemove))
  }

  function commitCreate(name: string) {
    const raw = name.trim()
    if (!raw) return
    try {
      const tag = ensureTag(raw)
      addTagId(tag.id)
    } catch {
      /* ensureTag 빈 문자열 */
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && query === "" && value.length > 0) {
      e.preventDefault()
      removeTagId(value[value.length - 1])
      return
    }
    if (e.key === "Enter") {
      e.preventDefault()
      const row = rows[highlight]
      if (row?.kind === "tag") {
        addTagId(row.tag.id)
      } else if (row?.kind === "create") {
        commitCreate(row.name)
      } else if (query.trim()) {
        commitCreate(query)
      }
      return
    }
    if (e.key === "ArrowDown") {
      e.preventDefault()
      if (!open) setOpen(true)
      if (rows.length === 0) return
      setHighlight((h) => Math.min(h + 1, rows.length - 1))
      return
    }
    if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlight((h) => Math.max(0, h - 1))
      return
    }
    if (e.key === "Escape") {
      setOpen(false)
    }
  }

  const inputId = id ?? "notion-tags"

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={inputId}>{label}</Label>
        <Link
          href="/templates/tags"
          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          태그 관리
        </Link>
      </div>
      <p className="text-xs text-muted-foreground">
        입력 후 Enter로 새 태그를 만들거나, 아래 목록에서 고릅니다. 여러 개
        붙일 수 있어요.
      </p>

      <div ref={containerRef} className="relative">
        <div
          className={cn(
            "flex min-h-10 flex-wrap gap-1.5 rounded-lg border border-input bg-background px-2 py-1.5 shadow-sm transition-[color,box-shadow]",
            "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50"
          )}
          onClick={() => inputRef.current?.focus()}
        >
          {value.map((tid) => {
            const t = tags.find((x) => x.id === tid)
            const name = t?.name ?? tid.slice(0, 8)
            const dot = t?.dotClass ?? "bg-muted-foreground"
            return (
              <span
                key={tid}
                className="inline-flex max-w-full items-center gap-1 rounded-md border border-border/80 bg-muted/50 py-0.5 pl-1.5 pr-1 text-xs font-medium"
              >
                <span
                  className={cn("size-2 shrink-0 rounded-full", dot)}
                  aria-hidden
                />
                <span className="truncate">{name}</span>
                <button
                  type="button"
                  className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label={`${name} 태그 제거`}
                  onClick={(e) => {
                    e.stopPropagation()
                    removeTagId(tid)
                  }}
                >
                  <X className="size-3" />
                </button>
              </span>
            )
          })}
          <Input
            ref={inputRef}
            id={inputId}
            type="text"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            className="min-w-[8rem] flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 md:min-w-[12rem]"
            placeholder={
              value.length === 0 ? "예: 운동, 축구…" : "태그 추가…"
            }
          />
        </div>

        {open && rows.length > 0 ? (
          <ul
            className="absolute top-full z-50 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-border bg-popover py-1 text-sm shadow-md ring-1 ring-foreground/10"
            role="listbox"
          >
            {rows.map((row, i) =>
              row.kind === "tag" ? (
                <li key={row.tag.id} role="option" aria-selected={i === highlight}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-muted",
                      i === highlight && "bg-muted"
                    )}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => addTagId(row.tag.id)}
                  >
                    <span
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        row.tag.dotClass
                      )}
                      aria-hidden
                    />
                    {row.tag.name}
                  </button>
                </li>
              ) : (
                <li key="create" role="option" aria-selected={i === highlight}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-2 px-3 py-2 text-left text-muted-foreground hover:bg-muted hover:text-foreground",
                      i === highlight && "bg-muted text-foreground"
                    )}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => commitCreate(row.name)}
                  >
                    <span className="text-xs font-medium text-primary">
                      새 태그
                    </span>
                    <span className="truncate">&quot;{row.name}&quot;</span>
                  </button>
                </li>
              )
            )}
          </ul>
        ) : null}
      </div>
    </div>
  )
}
