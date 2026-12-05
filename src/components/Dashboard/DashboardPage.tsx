import type { ReactNode } from 'react'

/** The frame of one Dashboard section: its title, then its content. */
export function DashboardPage({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-5xl">
      <h1 className="mb-6 text-2xl font-extrabold text-text md:text-3xl">{title}</h1>
      {children}
    </section>
  )
}

/** Stand-in content for a section that is not built yet. */
export function ComingSoon() {
  return (
    <p className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-center text-text-muted">
      هذا القسم قيد الإنشاء.
    </p>
  )
}
