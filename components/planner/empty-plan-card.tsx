"use client"

import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

import { scheduleSummary, templateAppliesToDate } from "./template-schedule"
import type { TemplateItem, YesterdayItem } from "./types"

type EmptyPlanCardProps = {
  referenceDate: Date | null
  /** 오늘 요일에 맞는 템플릿만 */
  autoTemplatesToday: TemplateItem[]
  autoScheduleSelected: Set<string>
  onToggleAutoSchedule: (templateId: string, checked: boolean) => void
  yesterdayTasks: YesterdayItem[]
  templatesAll: TemplateItem[]
  yesterdaySelected: Set<string>
  onToggleYesterday: (id: string, checked: boolean) => void
  templateQueueLength: number
  onAddTemplate: (templateId: string) => void
  canManualAddTemplate: (templateId: string) => boolean
  canGenerate: boolean
  onGenerate: () => void
}

export function EmptyPlanCard({
  referenceDate,
  autoTemplatesToday,
  autoScheduleSelected,
  onToggleAutoSchedule,
  yesterdayTasks,
  templatesAll,
  yesterdaySelected,
  onToggleYesterday,
  templateQueueLength,
  onAddTemplate,
  canManualAddTemplate,
  canGenerate,
  onGenerate,
}: EmptyPlanCardProps) {
  function yesterdayRowBlocked(y: YesterdayItem) {
    if (!referenceDate) return false
    const tpl = templatesAll.find((t) => t.id === y.templateId)
    if (!tpl) return false
    return (
      templateAppliesToDate(tpl, referenceDate) &&
      autoScheduleSelected.has(y.templateId)
    )
  }

  return (
    <Card className="border-border/80 shadow-lg shadow-black/20">
      <CardHeader>
        <CardTitle className="text-center text-xl font-semibold tracking-tight">
          오늘 뭐 할거야?
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">오늘 자동 제안</h2>
          <p className="text-xs text-muted-foreground">
            템플릿에 맞는 요일·매일 설정이 오늘에 해당하면 여기에 뜹니다. 체크 해제하면
            같은 줄기는 아래에서 다시 넣을 수 있어요.
          </p>
          {autoTemplatesToday.length === 0 ? (
            <p className="rounded-xl border border-border/80 bg-muted/30 p-4 text-sm text-muted-foreground">
              오늘 자동으로 넣을 템플릿이 없습니다. 어제 할 일이나 템플릿에서 추가해
              보세요.
            </p>
          ) : (
            <div className="space-y-2 rounded-xl border border-border/80 bg-muted/30 p-4">
              {autoTemplatesToday.map((t) => (
                <label
                  key={t.id}
                  className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-muted/50"
                >
                  <Checkbox
                    checked={autoScheduleSelected.has(t.id)}
                    onCheckedChange={(c) => onToggleAutoSchedule(t.id, c === true)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 flex-1 text-sm leading-relaxed">
                    <span className="font-medium">{t.name}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {scheduleSummary(t)}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">어제</h2>
          <div className="space-y-2 rounded-xl border border-border/80 bg-muted/30 p-4">
            {yesterdayTasks.map((y) => {
              const blocked = yesterdayRowBlocked(y)
              return (
                <div
                  key={y.id}
                  className={cn(
                    "rounded-lg p-2",
                    blocked ? "bg-muted/40" : "hover:bg-muted/50"
                  )}
                >
                  <label
                    className={cn(
                      "flex items-start gap-3",
                      blocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                    )}
                  >
                    <Checkbox
                      checked={yesterdaySelected.has(y.id)}
                      disabled={blocked}
                      onCheckedChange={(c) => onToggleYesterday(y.id, c === true)}
                      className="mt-0.5"
                    />
                    <span className="text-sm leading-relaxed">
                      {y.title}
                      {blocked ? (
                        <span className="mt-1 block text-xs text-muted-foreground">
                          위 자동 제안에 같은 계획 줄기가 포함되어 있어요. 어제에서
                          빼려면 자동 제안에서 해당 템플릿 체크를 해제하세요.
                        </span>
                      ) : null}
                    </span>
                  </label>
                </div>
              )
            })}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">템플릿</h2>
          <div className="space-y-2">
            {templatesAll.map((t) => {
              const canAdd = canManualAddTemplate(t.id)
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-card/60 px-3 py-2.5 shadow-sm"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={cn("size-2.5 shrink-0 rounded-full", t.dotClass)}
                        aria-hidden
                      />
                      <span className="truncate text-sm font-medium">{t.name}</span>
                    </div>
                    <span className="pl-3.5 text-[0.7rem] text-muted-foreground">
                      {scheduleSummary(t)}
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="secondary"
                    className="shrink-0 rounded-lg"
                    disabled={!canAdd}
                    aria-label={canAdd ? `${t.name} 추가` : `${t.name} — 이미 포함됨`}
                    onClick={() => onAddTemplate(t.id)}
                  >
                    <Plus className="size-4" />
                  </Button>
                </div>
              )
            })}
            {templateQueueLength > 0 ? (
              <p className="text-xs text-muted-foreground">
                {`수동으로 고른 템플릿 ${templateQueueLength}개가 대기 중입니다. 생성 시 같은 줄기는 한 번만 들어갑니다.`}
              </p>
            ) : null}
          </div>
        </section>

        <div className="flex flex-col items-center gap-2">
          <Button
            type="button"
            size="lg"
            className="min-w-[240px]"
            disabled={!canGenerate}
            onClick={onGenerate}
          >
            오늘 할 일 만들기
          </Button>
          {!canGenerate ? (
            <p className="text-center text-xs text-muted-foreground">
              자동 제안을 켜거나, 어제 할 일을 고르거나, 템플릿을 추가해 주세요.
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
