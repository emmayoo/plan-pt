import Link from "next/link"

import { TemplateEditForm } from "@/components/templates/template-edit-form"

export const metadata = {
  title: "템플릿 수정",
}

const btnGhostSm =
  "inline-flex h-7 shrink-0 items-center justify-center gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] font-medium whitespace-nowrap text-foreground no-underline outline-none transition-all hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

type PageProps = { params: Promise<{ id: string }> }

export default async function EditTemplatePage({ params }: PageProps) {
  const { id } = await params
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/80 px-6 py-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/templates" className={btnGhostSm}>
            ← 목록
          </Link>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              템플릿
            </p>
            <h1 className="text-lg font-semibold tracking-tight md:text-xl">수정</h1>
          </div>
        </div>
      </header>
      <main className="flex-1 px-4 py-6 md:px-8">
        <TemplateEditForm templateId={id} />
      </main>
    </>
  )
}
