"use client"

import Link from "next/link"
import { Pencil, Plus } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useTemplateStore } from "@/lib/stores/template-store"
import { resolveTemplate } from "@/components/planner/template-defaults"

import { TagBadges } from "@/components/tags/tag-badges"
import { scheduleSummary } from "@/components/planner/template-schedule"

import { MigrateLegacyTemplateTags } from "./migrate-legacy-template-tags"

export function TemplateList() {
  const templates = useTemplateStore((s) => s.templates)

  return (
    <div className="space-y-4">
      <MigrateLegacyTemplateTags />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{templates.length}개의 템플릿</p>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/templates/tags"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "no-underline"
            )}
          >
            태그 관리
          </Link>
          <Link
            href="/templates/new"
            className={cn(buttonVariants(), "inline-flex gap-1.5 no-underline")}
          >
            <Plus className="size-4" />새 템플릿
          </Link>
        </div>
      </div>

      {templates.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border/80 py-12 text-center">
          <p className="text-sm text-muted-foreground">아직 템플릿이 없습니다.</p>
          <Link
            href="/templates/new"
            className={cn(buttonVariants(), "mt-4 inline-flex no-underline")}
          >
            첫 템플릿 만들기
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border/80">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border/80 bg-muted/40 text-left text-xs font-medium text-muted-foreground">
                  <th className="w-10 px-3 py-2.5" scope="col">
                    <span className="sr-only">색</span>
                  </th>
                  <th className="px-3 py-2.5" scope="col">
                    제목
                  </th>
                  <th className="min-w-36 px-3 py-2.5" scope="col">
                    태그
                  </th>
                  <th className="min-w-48 px-3 py-2.5" scope="col">
                    스케줄
                  </th>
                  <th className="w-28 px-3 py-2.5 text-right" scope="col">
                    예상 시간
                  </th>
                  <th className="w-14 px-2 py-2.5 text-center" scope="col">
                    <span className="sr-only">수정</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {templates.map((t) => {
                  const r = resolveTemplate(t)
                  return (
                    <tr
                      key={t.id}
                      className="border-b border-border/80 transition-colors last:border-b-0 hover:bg-muted/30"
                    >
                      <td className="px-3 py-2.5 align-middle">
                        <span
                          className={cn(
                            "inline-block size-3 rounded-full align-middle",
                            r.dotClass
                          )}
                          aria-hidden
                        />
                      </td>
                      <td className="px-3 py-2.5 align-middle font-medium">{t.name}</td>
                      <td className="px-3 py-2.5 align-middle">
                        <TagBadges tagIds={t.tagIds} compact />
                      </td>
                      <td className="max-w-[20rem] px-3 py-2.5 align-middle text-muted-foreground">
                        <span className="line-clamp-2" title={scheduleSummary(t)}>
                          {scheduleSummary(t)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 align-middle text-right tabular-nums text-muted-foreground">
                        {r.durationMinutes}분
                        {t.durationMinutes == null ? (
                          <span className="ml-1 text-xs">(기본)</span>
                        ) : null}
                      </td>
                      <td className="px-2 py-2.5 align-middle text-center">
                        <Link
                          href={`/templates/${t.id}/edit`}
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "icon" }),
                            "text-muted-foreground hover:text-foreground"
                          )}
                          aria-label={`${t.name} 수정`}
                        >
                          <Pencil className="size-4" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
