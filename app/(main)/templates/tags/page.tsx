import Link from "next/link"

import { TagManager } from "@/components/tags/tag-manager"

export const metadata = {
  title: "태그 관리",
}

const btnGhostSm =
  "inline-flex h-7 shrink-0 items-center justify-center gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] font-medium whitespace-nowrap text-foreground no-underline outline-none transition-all hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function TemplateTagsPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/80 px-6 py-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/templates" className={btnGhostSm}>
            ← 템플릿
          </Link>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground">
              템플릿
            </p>
            <h1 className="text-lg font-semibold tracking-tight md:text-xl">
              태그 관리
            </h1>
          </div>
        </div>
      </header>
      <main className="flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-2xl space-y-4">
          <p className="text-sm text-muted-foreground">
            태그 이름·색을 바꾸거나 삭제할 수 있습니다. 삭제하면 모든 템플릿에서
            해당 태그만 빠집니다.
          </p>
          <TagManager />
        </div>
      </main>
    </>
  )
}
