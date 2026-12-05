import { EyeOff, Phone, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import type { FeedbackEntry, FeedbackType } from '../../server/cafe'
import { feedbackTypeLabels } from './feedbackTypeLabels'

const typeBadgeStyles: Record<FeedbackType, string> = {
  suggestion: 'border-sky-400/40 bg-sky-500/10 text-sky-200',
  complaint: 'border-red-400/40 bg-red-500/10 text-red-200',
  general: 'border-gold/40 bg-gold/10 text-gold-light',
}

const dateFormat = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Cairo',
})

/**
 * One Feedback in the Dashboard list. `actions` holds the Owner's controls for it (Hide, delete,
 * and the Manual-mode pick control), laid out in one row at the bottom of the card.
 * `showFeatured` marks the Owner's picks with «مميز» (only meaningful in Manual mode).
 */
export function FeedbackEntryCard({
  entry,
  actions,
  showFeatured = false,
}: {
  entry: FeedbackEntry
  actions?: ReactNode
  showFeatured?: boolean
}) {
  return (
    <article
      className={`rounded-2xl border bg-card/50 p-4 md:p-5 ${entry.hidden ? 'border-border/40 opacity-75' : 'border-border/70'}`}
    >
      <header className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${typeBadgeStyles[entry.type]}`}>
          {feedbackTypeLabels[entry.type]}
        </span>
        {entry.rating !== null && <Rating stars={entry.rating} />}
        {showFeatured && entry.featured && (
          <span className="inline-flex items-center gap-1 rounded-full border border-gold/60 bg-gold/15 px-2.5 py-0.5 font-semibold text-gold">
            <Star size={14} strokeWidth={1.8} className="fill-gold" />
            مميز
          </span>
        )}
        {entry.hidden && (
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-bg-secondary px-2.5 py-0.5 text-text-muted">
            <EyeOff size={14} strokeWidth={1.8} />
            مخفي
          </span>
        )}
        <time dateTime={entry.createdAt.toISOString()} className="ms-auto text-xs text-text-muted">
          {dateFormat.format(entry.createdAt)}
        </time>
      </header>

      <p className="mb-4 whitespace-pre-line break-words text-text">{entry.message}</p>

      <dl className="mb-4 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3">
        <Detail label="الاسم">{entry.name || <span className="text-text-muted">لم يذكر</span>}</Detail>
        <Detail label="الهاتف">
          {entry.phone ? (
            <a href={`tel:${entry.phone.replace(/[\s-]/g, '')}`} className="group inline-flex items-center gap-1" dir="ltr">
              <Phone size={14} strokeWidth={1.8} className="text-gold" />
              <span className="text-gold underline-offset-2 group-hover:underline">{entry.phone}</span>
            </a>
          ) : (
            <span className="text-text-muted">لم يذكر</span>
          )}
        </Detail>
        {entry.type === 'general' && (
          <Detail label="موافقة النشر">{entry.publishingConsent ? 'موافق على النشر' : 'غير موافق'}</Detail>
        )}
      </dl>

      {actions && <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-3">{actions}</div>}
    </article>
  )
}

function Rating({ stars }: { stars: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${stars} من 5 نجوم`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={15}
          strokeWidth={1.8}
          className={n <= stars ? 'fill-gold text-gold' : 'text-border'}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="text-text-muted">{label}:</dt>
      <dd className="font-semibold text-text">{children}</dd>
    </div>
  )
}
