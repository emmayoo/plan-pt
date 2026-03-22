import { TemplateList } from "@/components/templates/template-list"

export const metadata = {
  title: "템플릿",
}

export default function TemplatesPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/80 px-6 py-4 backdrop-blur-md">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-lg font-semibold tracking-tight md:text-xl">템플릿</h1>
        </div>
      </header>
      <main className="flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-3xl">
          <TemplateList />
        </div>
      </main>
    </>
  )
}
