import { Link } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { Hand, Sparkles, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import type { FeaturedReview, SelectionMode } from '../../server/cafe'
import { setSelectionMode } from '../../server/featured-reviews.functions'
import { useFeedbackAction } from './useFeedbackAction'

const card = 'rounded-2xl border border-border/70 bg-card/40 p-4 sm:p-5'

const modes: { mode: SelectionMode; label: string; description: string; icon: ReactNode }[] = [
  {
    mode: 'automatic',
    label: 'تلقائي',
    description: 'أعلى الآراء العامة تقييمًا ثم الأحدث، بموافقة أصحابها على النشر.',
    icon: <Sparkles size={18} strokeWidth={1.8} />,
  },
  {
    mode: 'manual',
    label: 'يدوي',
    description: 'تختار بنفسك حتى خمسة آراء من صفحة الفيدباك، دون إكمال تلقائي.',
    icon: <Hand size={18} strokeWidth={1.8} />,
  },
]

/** The Owner's Automatic / Manual switch for Featured Reviews. Picks are kept either way. */
export function SelectionModeSwitch({ selectionMode }: { selectionMode: SelectionMode }) {
  const save = useServerFn(setSelectionMode)
  const { pending, error, run } = useFeedbackAction()

  return (
    <div className="space-y-2">
      <div role="radiogroup" aria-label="طريقة اختيار الآراء المميزة" className="grid gap-3 sm:grid-cols-2">
        {modes.map(({ mode, label, description, icon }) => {
          const checked = mode === selectionMode
          return (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={pending}
              onClick={() => !checked && run(() => save({ data: { mode } }))}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-start transition-colors disabled:opacity-60 ${checked ? 'border-gold bg-gold/10' : 'border-border/70 bg-card/40 hover:border-gold/60'}`}
            >
              <span
                className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${checked ? 'border-gold' : 'border-border'}`}
                aria-hidden="true"
              >
                {checked && <span className="size-2.5 rounded-full bg-gold" />}
              </span>
              <span className="space-y-1">
                <span className={`flex items-center gap-1.5 font-bold ${checked ? 'text-gold' : 'text-text'}`}>
                  {icon}
                  {label}
                </span>
                <span className="block text-sm text-text-muted">{description}</span>
              </span>
            </button>
          )
        })}
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-200">
          {error}
        </p>
      )}
    </div>
  )
}

/** What the homepage shows right now under «آراء زوارنا». */
export function FeaturedReviewsPreview({
  selectionMode,
  reviews,
}: {
  selectionMode: SelectionMode
  reviews: FeaturedReview[]
}) {
  const manageLink = (
    <Link to="/admin/feedback" search={{ type: 'general' }} className="group font-semibold">
      <span className="text-gold underline-offset-2 group-hover:underline">اختيار الآراء من صفحة الفيدباك</span>
    </Link>
  )

  if (reviews.length === 0) {
    return (
      <div className={`${card} space-y-2 py-8 text-center`}>
        <p className="font-bold text-text">لا تظهر أي آراء مميزة في الموقع الآن</p>
        <p className="text-sm text-text-muted">
          {selectionMode === 'manual'
            ? 'لم تختر أي رأي بعد. '
            : 'ستظهر هنا تلقائيًا الآراء العامة التي وافق أصحابها على نشرها.'}
          {selectionMode === 'manual' && manageLink}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-muted">
        <span>
          {selectionMode === 'manual' ? `اخترت ${reviews.length} من 5` : `${reviews.length} من 5`} · بالترتيب الذي تظهر به في
          الموقع
        </span>
        {selectionMode === 'manual' && manageLink}
      </p>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <li key={review.id} className={`${card} flex flex-col gap-3`}>
            <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${review.rating} من 5 نجوم`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={15}
                  strokeWidth={1.8}
                  className={n <= review.rating ? 'fill-gold text-gold' : 'text-border'}
                  aria-hidden="true"
                />
              ))}
            </span>
            <p className="flex-1 text-sm leading-7 text-text">{review.message}</p>
            <p className="flex items-center justify-between border-t border-border/40 pt-2 text-sm">
              <span className="font-bold text-gold">{review.firstName}</span>
              <span className="text-xs text-text-muted">{review.monthYear}</span>
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}
