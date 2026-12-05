import { Coffee } from 'lucide-react'
import type { FormEvent, ReactNode } from 'react'

/** Centered card holding the Owner Setup and sign-in forms. */
export function AuthCard({
  title,
  description,
  error,
  submitting,
  submitLabel,
  onSubmit,
  children,
}: {
  title: string
  description?: string
  error: string
  submitting: boolean
  submitLabel: string
  onSubmit: (form: FormData) => void
  children: ReactNode
}) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(new FormData(event.currentTarget))
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl border border-border/70 bg-card/60 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] md:p-8"
      >
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-card text-gold">
            <Coffee size={22} strokeWidth={1.8} />
          </span>
          <h1 className="text-2xl font-extrabold text-text">{title}</h1>
          {description && <p className="text-sm text-text-muted">{description}</p>}
        </div>
        <div className="flex flex-col gap-4">{children}</div>
        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-xl bg-gold px-4 py-3 font-bold text-bg transition-colors hover:bg-gold-light disabled:opacity-60"
        >
          {submitting ? 'جارٍ التحميل…' : submitLabel}
        </button>
      </form>
    </main>
  )
}

export function AuthField({
  label,
  name,
  type = 'text',
  autoComplete,
}: {
  label: string
  name: string
  type?: string
  autoComplete?: string
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-text">
      {label}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        dir={type === 'text' ? undefined : 'ltr'}
        className="rounded-xl border border-border bg-bg-secondary px-3 py-2.5 text-base font-normal text-text outline-none focus:border-gold"
      />
    </label>
  )
}
