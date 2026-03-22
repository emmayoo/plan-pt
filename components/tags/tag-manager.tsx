"use client"

import * as React from "react"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useTagStore } from "@/lib/stores/tag-store"
import { useTemplateStore } from "@/lib/stores/template-store"
import { TEMPLATE_DOT_PRESETS } from "@/components/templates/template-color-presets"
import { normalizeTagDisplay } from "@/lib/tags/tag-utils"

function TagNameField({ id, name }: { id: string; name: string }) {
  const updateTag = useTagStore((s) => s.updateTag)
  const [v, setV] = React.useState(name)
  React.useEffect(() => {
    setV(name)
  }, [name])
  return (
    <Input
      id={`tag-name-${id}`}
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => {
        const n = normalizeTagDisplay(v)
        if (!n) {
          setV(name)
          return
        }
        if (n !== name) updateTag(id, { name: n })
      }}
      className="h-9"
    />
  )
}

export function TagManager() {
  const tags = useTagStore((s) => s.tags)
  const updateTag = useTagStore((s) => s.updateTag)
  const removeTag = useTagStore((s) => s.removeTag)
  const stripTagIdFromAllTemplates = useTemplateStore(
    (s) => s.stripTagIdFromAllTemplates
  )

  return (
    <div className="space-y-3">
      {tags.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border/80 py-10 text-center text-sm text-muted-foreground">
          등록된 태그가 없습니다. 템플릿 편집에서 태그를 추가하면 여기에
          나타납니다.
        </p>
      ) : (
        <ul className="space-y-2">
          {tags.map((t) => (
            <li
              key={t.id}
              className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/40 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {TEMPLATE_DOT_PRESETS.map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      aria-label={p.label}
                      aria-pressed={t.dotClass === p.className}
                      className={cn(
                        "size-8 rounded-full ring-2 ring-offset-2 ring-offset-background transition-shadow",
                        p.className,
                        t.dotClass === p.className
                          ? "ring-foreground"
                          : "ring-transparent hover:ring-muted-foreground/40"
                      )}
                      onClick={() =>
                        updateTag(t.id, { dotClass: p.className })
                      }
                    />
                  ))}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <Label htmlFor={`tag-name-${t.id}`} className="sr-only">
                    태그 이름
                  </Label>
                  <TagNameField id={t.id} name={t.name} />
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => {
                  stripTagIdFromAllTemplates(t.id)
                  removeTag(t.id)
                }}
              >
                <Trash2 className="size-4" />
                삭제
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
