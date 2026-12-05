import { MessageSquareText, Star } from 'lucide-react'
import type { FeedbackStatistics as Statistics, FeedbackType, Star as StarCount } from '../../server/cafe'

const typeLabels: { type: FeedbackType; label: string }[] = [
  { type: 'general', label: 'رأي عام' },
  { type: 'suggestion', label: 'اقتراح' },
  { type: 'complaint', label: 'شكوى' },
]

const stars: StarCount[] = [5, 4, 3, 2, 1]

const number = new Intl.NumberFormat('ar-EG-u-nu-latn')
const average = new Intl.NumberFormat('ar-EG-u-nu-latn', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const percent = new Intl.NumberFormat('ar-EG-u-nu-latn', { style: 'percent', maximumFractionDigits: 0 })

const card = 'rounded-2xl border border-border/70 bg-card/40 p-4 sm:p-5'

/** The all-time Feedback statistics on the Dashboard Overview, or an empty state. */
export function FeedbackStatistics({ statistics }: { statistics: Statistics }) {
  if (statistics.total === 0) {
    return (
      <div className={`${card} flex flex-col items-center gap-3 py-10 text-center`}>
        <MessageSquareText size={32} className="text-gold/70" aria-hidden="true" />
        <p className="text-lg font-bold text-text">لم تصل أي آراء بعد</p>
        <p className="max-w-sm text-sm text-text-muted">
          ستظهر هنا الإحصائيات بمجرد أن يرسل الزوار أول رأي من الموقع.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatTile label="إجمالي الآراء" value={number.format(statistics.total)} />
        <StatTile
          label="متوسط التقييم"
          value={statistics.averageRating === null ? '—' : average.format(statistics.averageRating)}
          suffix={statistics.averageRating === null ? undefined : 'من 5'}
          note={
            statistics.ratedCount === 0 ? 'لا توجد تقييمات' : `من ${number.format(statistics.ratedCount)} تقييم`
          }
        />
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {typeLabels.map(({ type, label }) => (
          <StatTile key={type} label={label} value={number.format(statistics.perType[type])} small />
        ))}
      </div>

      <StarDistribution statistics={statistics} />
    </div>
  )
}

function StatTile({
  label,
  value,
  suffix,
  note,
  small = false,
}: {
  label: string
  value: string
  suffix?: string
  note?: string
  small?: boolean
}) {
  return (
    <div className={card}>
      <p className="text-sm text-text-muted">{label}</p>
      <p className={`mt-1 font-extrabold text-text tabular-nums ${small ? 'text-2xl' : 'text-3xl sm:text-4xl'}`}>
        {value}
        {suffix && <span className="ms-1.5 text-sm font-semibold text-text-muted">{suffix}</span>}
      </p>
      {note && <p className="mt-1 text-xs text-text-muted">{note}</p>}
    </div>
  )
}

/** One row per star 5 to 1: label, a bar of its share of rated Feedback, and the count. */
function StarDistribution({ statistics }: { statistics: Statistics }) {
  const { ratedCount, perStar } = statistics
  return (
    <section className={card} aria-labelledby="star-distribution-title">
      <h2 id="star-distribution-title" className="text-base font-bold text-text">
        توزيع التقييمات
      </h2>
      <p className="mb-4 text-xs text-text-muted">الآراء التي تحمل تقييمًا فقط</p>
      <ul className="space-y-2.5">
        {stars.map((star) => {
          const count = perStar[star]
          const share = ratedCount === 0 ? 0 : count / ratedCount
          return (
            <li
              key={star}
              className="grid grid-cols-[2.75rem_1fr_2rem_2.75rem] items-center gap-3 text-sm"
            >
              <span className="flex items-center gap-1 font-semibold text-text tabular-nums">
                {star}
                <span className="sr-only"> نجوم</span>
                <Star size={14} className="fill-gold text-gold" aria-hidden="true" />
              </span>
              <span className="h-2.5 overflow-hidden rounded-full bg-gold/15" aria-hidden="true">
                <span
                  className="block h-full rounded-full bg-gold"
                  style={{ width: `${share * 100}%`, minWidth: count > 0 ? '0.5rem' : undefined }}
                />
              </span>
              {/* Count and share in their own cells: side by side in one run, RTL bidi glues the digits together. */}
              <span className="text-start font-semibold text-text tabular-nums">{number.format(count)}</span>
              <span className="text-start text-xs text-text-muted tabular-nums">{percent.format(share)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
