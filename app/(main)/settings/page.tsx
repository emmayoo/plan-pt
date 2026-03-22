import { ThemePreference } from "@/components/theme-preference"

export const metadata = {
  title: "설정",
}

export default function SettingsPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/80 px-6 py-4 backdrop-blur-md">
        <h1 className="text-lg font-semibold tracking-tight md:text-xl">설정</h1>
      </header>
      <main className="flex-1 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-lg space-y-6">
          <ThemePreference />
        </div>
      </main>
    </>
  )
}
