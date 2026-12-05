import { ArrowDown, ArrowUp, type LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

/** A square, thumb-sized icon button (44px) with an Arabic label for screen readers. */
export function IconButton({
  icon: Icon,
  label,
  tone = 'default',
  ...props
}: { icon: LucideIcon; label: string; tone?: 'default' | 'danger' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-bg-secondary/70 transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
        tone === 'danger' ? 'text-red-300 hover:border-red-400/70' : 'text-text-muted hover:border-gold hover:text-gold'
      }`}
    >
      <Icon size={18} strokeWidth={1.9} />
    </button>
  )
}

/** Up / down buttons: up is earlier in the Menu, down is later. */
export function MoveButtons({
  what,
  isFirst,
  isLast,
  disabled,
  onMove,
}: {
  what: string
  isFirst: boolean
  isLast: boolean
  disabled: boolean
  onMove: (direction: 'earlier' | 'later') => void
}) {
  return (
    <>
      <IconButton icon={ArrowUp} label={`تحريك ${what} لأعلى`} disabled={disabled || isFirst} onClick={() => onMove('earlier')} />
      <IconButton icon={ArrowDown} label={`تحريك ${what} لأسفل`} disabled={disabled || isLast} onClick={() => onMove('later')} />
    </>
  )
}

export function PrimaryButton({ children, ...props }: { children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2.5 font-bold text-bg transition-colors hover:bg-gold-light disabled:opacity-60"
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ children, ...props }: { children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card/60 px-4 py-2.5 font-semibold text-text transition-colors hover:border-gold hover:text-gold disabled:opacity-60"
    >
      {children}
    </button>
  )
}

export function DangerButton({ children, ...props }: { children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-500/85 px-4 py-2.5 font-bold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
    >
      {children}
    </button>
  )
}

export const inputClass =
  'w-full rounded-xl border border-border bg-bg-secondary px-3 py-2.5 text-base font-normal text-text outline-none focus:border-gold'

export function FieldError({ message }: { message: string }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
      {message}
    </p>
  )
}

/** Asks "are you sure?" in place of the row's buttons: easier on a phone than a dialog. */
export function ConfirmDelete({
  question,
  pending,
  onConfirm,
  onCancel,
}: {
  question: string
  pending: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div role="group" aria-label={question} className="flex w-full flex-wrap items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/10 p-3">
      <p className="w-full text-sm font-semibold text-red-100 sm:w-auto sm:flex-1">{question}</p>
      <DangerButton onClick={onConfirm} disabled={pending}>
        {pending ? 'جارٍ الحذف…' : 'نعم، احذف'}
      </DangerButton>
      <SecondaryButton onClick={onCancel} disabled={pending}>
        إلغاء
      </SecondaryButton>
    </div>
  )
}
