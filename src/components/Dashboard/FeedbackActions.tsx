import { useServerFn } from '@tanstack/react-start'
import { Eye, EyeOff, Star, Trash2 } from 'lucide-react'
import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import type { FeedbackEntry } from '../../server/cafe'
import { pickFeaturedReview, unpickFeaturedReview } from '../../server/featured-reviews.functions'
import { deleteFeedback, hideFeedback, unhideFeedback } from '../../server/feedback-moderation.functions'
import { useFeedbackAction } from './useFeedbackAction'

/** A small button in a Feedback card's action row. */
export function FeedbackActionButton({
  icon,
  children,
  tone = 'default',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ReactNode; tone?: 'default' | 'danger' }) {
  const toneStyles =
    tone === 'danger'
      ? 'border-red-400/40 text-red-200 hover:border-red-300 hover:bg-red-500/10'
      : 'border-border text-text hover:border-gold hover:text-gold'
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center gap-1.5 rounded-lg border bg-card/60 px-3 py-1.5 text-sm font-semibold transition-colors disabled:opacity-60 ${toneStyles}`}
    >
      {icon}
      {children}
    </button>
  )
}

function ActionError({ message }: { message: string }) {
  if (!message) return null
  return (
    <span role="alert" className="text-sm text-red-200">
      {message}
    </span>
  )
}

/** Hide / unhide: Hidden Feedback can never become a Featured Review. */
export function HideFeedbackButton({ entry }: { entry: FeedbackEntry }) {
  const hide = useServerFn(hideFeedback)
  const unhide = useServerFn(unhideFeedback)
  const { pending, error, run } = useFeedbackAction()
  const toggle = () => run(() => (entry.hidden ? unhide : hide)({ data: { id: entry.id } }))

  return (
    <>
      <FeedbackActionButton
        onClick={toggle}
        disabled={pending}
        aria-pressed={entry.hidden}
        icon={entry.hidden ? <Eye size={16} strokeWidth={1.8} /> : <EyeOff size={16} strokeWidth={1.8} />}
      >
        {entry.hidden ? 'إظهار' : 'إخفاء'}
      </FeedbackActionButton>
      <ActionError message={error} />
    </>
  )
}

/** Manual mode: pick / unpick Feedback as a Featured Review (up to five). */
export function PickFeaturedReviewButton({ entry }: { entry: FeedbackEntry }) {
  const pick = useServerFn(pickFeaturedReview)
  const unpick = useServerFn(unpickFeaturedReview)
  const { pending, error, run } = useFeedbackAction()
  const toggle = () => run(() => (entry.featured ? unpick : pick)({ data: { id: entry.id } }))

  return (
    <>
      <FeedbackActionButton
        onClick={toggle}
        disabled={pending}
        aria-pressed={entry.featured}
        icon={<Star size={16} strokeWidth={1.8} className={entry.featured ? 'fill-gold text-gold' : undefined} />}
      >
        {entry.featured ? 'إلغاء التمييز' : 'تمييز في الموقع'}
      </FeedbackActionButton>
      <ActionError message={error} />
    </>
  )
}

/** Permanent delete, after the Owner confirms in place. */
export function DeleteFeedbackButton({ entry }: { entry: FeedbackEntry }) {
  const remove = useServerFn(deleteFeedback)
  const { pending, error, run } = useFeedbackAction()
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <FeedbackActionButton tone="danger" onClick={() => setConfirming(true)} icon={<Trash2 size={16} strokeWidth={1.8} />}>
        حذف
      </FeedbackActionButton>
    )
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-red-400/40 bg-red-500/10 px-2 py-1">
      <span className="text-sm text-red-100">حذف هذه الرسالة نهائيًا؟</span>
      <FeedbackActionButton
        tone="danger"
        disabled={pending}
        onClick={() => run(() => remove({ data: { id: entry.id } }))}
        icon={<Trash2 size={16} strokeWidth={1.8} />}
      >
        {pending ? 'جارٍ الحذف…' : 'تأكيد الحذف'}
      </FeedbackActionButton>
      <FeedbackActionButton disabled={pending} onClick={() => setConfirming(false)}>
        إلغاء
      </FeedbackActionButton>
      <ActionError message={error} />
    </span>
  )
}
