"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useTemplateStore } from "@/lib/stores/template-store"
import { TEMPLATE_DEFAULTS } from "@/components/planner/template-defaults"

import { NotionTagInput } from "@/components/tags/notion-tag-input"

import { TEMPLATE_DOT_PRESETS } from "./template-color-presets"
import {
  type TemplateFormState,
  emptyCreateFormState,
  sparseTemplateFromForm,
  templateToFormState,
  validateTemplateForm,
} from "./template-form-model"

const WEEK = [
  { d: 0, label: "일" },
  { d: 1, label: "월" },
  { d: 2, label: "화" },
  { d: 3, label: "수" },
  { d: 4, label: "목" },
  { d: 5, label: "금" },
  { d: 6, label: "토" },
] as const

type Props = { mode: "create" } | { mode: "edit"; templateId: string }

export function TemplateForm(props: Props) {
  const router = useRouter()
  const addTemplate = useTemplateStore((s) => s.addTemplate)
  const replaceTemplate = useTemplateStore((s) => s.replaceTemplate)
  const templates = useTemplateStore((s) => s.templates)

  const [form, setForm] = React.useState<TemplateFormState>(() =>
    emptyCreateFormState()
  )
  const [error, setError] = React.useState<string | null>(null)

  const editingId = props.mode === "edit" ? props.templateId : null

  React.useEffect(() => {
    if (editingId == null) return
    const t = templates.find((x) => x.id === editingId)
    if (t) setForm(templateToFormState(t))
  }, [editingId, templates])

  const editTarget =
    editingId != null ? templates.find((t) => t.id === editingId) : undefined

  if (props.mode === "edit" && !editTarget) {
    return (
      <Card className="mx-auto max-w-lg border-border/80 shadow-md">
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          템플릿을 찾을 수 없습니다.
        </CardContent>
        <CardFooter className="justify-end border-t border-border/80 bg-muted/20">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/templates")}
          >
            목록으로
          </Button>
        </CardFooter>
      </Card>
    )
  }

  function toggleDay(d: number) {
    setForm((prev) => ({
      ...prev,
      daysOfWeek: prev.daysOfWeek.includes(d)
        ? prev.daysOfWeek.filter((x) => x !== d)
        : [...prev.daysOfWeek, d].sort((a, b) => a - b),
    }))
  }

  const previewDot = form.dotClass.trim() || TEMPLATE_DEFAULTS.dotClass
  const previewDur =
    form.durationMinutes.trim() === ""
      ? TEMPLATE_DEFAULTS.durationMinutes
      : Number.parseInt(form.durationMinutes, 10)
  const previewDurOk = Number.isFinite(previewDur) && previewDur > 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const msg = validateTemplateForm(form)
    if (msg) {
      setError(msg)
      return
    }
    setError(null)
    const id = editingId ?? crypto.randomUUID()
    const item = sparseTemplateFromForm(id, form)
    if (props.mode === "create") {
      addTemplate(item)
    } else {
      replaceTemplate(item)
    }
    router.push("/templates")
  }

  const title = props.mode === "create" ? "새 템플릿" : "템플릿 수정"

  return (
    <Card className="mx-auto max-w-lg border-border/80 shadow-md">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="tpl-name">제목</Label>
            <Input
              id="tpl-name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="예: 아침 러닝"
              autoComplete="off"
              required
            />
          </div>

          <NotionTagInput
            id="tpl-tags"
            label="태그"
            value={form.tagIds}
            onChange={(tagIds) => setForm((p) => ({ ...p, tagIds }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="tpl-from">적용 시작일</Label>
              <Input
                id="tpl-from"
                type="date"
                value={form.validFrom}
                onChange={(e) => setForm((p) => ({ ...p, validFrom: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tpl-until">적용 종료일</Label>
              <Input
                id="tpl-until"
                type="date"
                value={form.validUntil}
                onChange={(e) => setForm((p) => ({ ...p, validUntil: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>색</Label>
            <div className="flex flex-wrap gap-2">
              {TEMPLATE_DOT_PRESETS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  aria-label={p.label}
                  aria-pressed={form.dotClass === p.className}
                  className={cn(
                    "size-9 rounded-full ring-2 ring-offset-2 ring-offset-background transition-shadow",
                    p.className,
                    form.dotClass === p.className
                      ? "ring-foreground"
                      : "ring-transparent hover:ring-muted-foreground/40"
                  )}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, dotClass: p.className }))
                  }
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tpl-dur">예상 시간 (분)</Label>
            <Input
              id="tpl-dur"
              inputMode="numeric"
              value={form.durationMinutes}
              onChange={(e) =>
                setForm((p) => ({ ...p, durationMinutes: e.target.value }))
              }
              placeholder={`비우면 ${TEMPLATE_DEFAULTS.durationMinutes}분`}
            />
          </div>

          <div className={cn("space-y-2")}>
            <Label>요일</Label>
            <div className="flex flex-wrap gap-2">
              <label className="flex cursor-pointer items-center gap-3 pr-3 border-r border-border/80">
                <Checkbox
                  checked={form.isDaily}
                  onCheckedChange={(c) =>
                    setForm((p) => ({ ...p, isDaily: c === true }))
                  }
                  className="mt-0.5"
                />
                <span className="text-sm font-medium">매일</span>
              </label>
              {WEEK.map(({ d, label }) => (
                <Button
                  key={d}
                  type="button"
                  size="sm"
                  variant={form.daysOfWeek.includes(d) ? "default" : "outline"}
                  className={cn(
                    "min-w-10",
                    form.isDaily && "pointer-events-none opacity-50"
                  )}
                  disabled={form.isDaily}
                  onClick={() => toggleDay(d)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2 border-t border-border/80 bg-muted/20 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/templates")}
          >
            취소
          </Button>
          <Button type="submit">저장</Button>
        </CardFooter>
      </form>
    </Card>
  )
}
