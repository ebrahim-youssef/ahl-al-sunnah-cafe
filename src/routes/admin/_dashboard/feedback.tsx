import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { DashboardPage } from '../../../components/Dashboard/DashboardPage'
import { DeleteFeedbackButton, HideFeedbackButton, PickFeaturedReviewButton } from '../../../components/Dashboard/FeedbackActions'
import { FeedbackEntryCard } from '../../../components/Dashboard/FeedbackEntryCard'
import { feedbackTypeLabels } from '../../../components/Dashboard/feedbackTypeLabels'
import type { FeedbackType } from '../../../server/cafe'
import { getFeedbackList } from '../../../server/feedback-moderation.functions'

interface FeedbackSearch {
  type?: FeedbackType
  rating?: number
  page?: number
}

const types = Object.keys(feedbackTypeLabels) as FeedbackType[]

export const Route = createFileRoute('/admin/_dashboard/feedback')({
  // Unknown values are dropped here for clean URLs; the Café module ignores them anyway.
  validateSearch: (search: Record<string, unknown>): FeedbackSearch => {
    const rating = Number(search.rating)
    const page = Number(search.page)
    return {
      type: types.includes(search.type as FeedbackType) ? (search.type as FeedbackType) : undefined,
      rating: Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : undefined,
      page: Number.isInteger(page) && page > 1 ? page : undefined,
    }
  },
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getFeedbackList({ data: deps }),
  component: FeedbackPage,
})

const selectStyles =
  'rounded-xl border border-border bg-bg-secondary px-3 py-2 text-base text-text outline-none focus:border-gold'

function FeedbackPage() {
  const list = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const filtered = search.type !== undefined || search.rating !== undefined
  const manual = list.selectionMode === 'manual'

  // Changing a filter starts again from the first page.
  const setFilter = (filter: Pick<FeedbackSearch, 'type' | 'rating'>) =>
    navigate({ search: (prev) => ({ ...prev, ...filter, page: undefined }) })

  return (
    <DashboardPage title="الفيدباك">
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm font-semibold text-text-muted">
          النوع
          <select
            className={selectStyles}
            value={search.type ?? ''}
            onChange={(e) => setFilter({ type: (e.target.value || undefined) as FeedbackType | undefined })}
          >
            <option value="">كل الأنواع</option>
            {types.map((type) => (
              <option key={type} value={type}>
                {feedbackTypeLabels[type]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-text-muted">
          التقييم
          <select
            className={selectStyles}
            value={search.rating ?? ''}
            onChange={(e) => setFilter({ rating: e.target.value ? Number(e.target.value) : undefined })}
          >
            <option value="">كل التقييمات</option>
            {[5, 4, 3, 2, 1].map((stars) => (
              <option key={stars} value={stars}>
                {stars} {stars === 1 ? 'نجمة' : stars === 2 ? 'نجمتان' : 'نجوم'}
              </option>
            ))}
          </select>
        </label>
        <p className="ms-auto text-sm text-text-muted">{list.total} رسالة</p>
      </div>

      {manual && (
        <p className="mb-5 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-text-muted">
          طريقة الاختيار يدوية: اختر حتى خمسة آراء عامة وافق أصحابها على النشر لتظهر في الموقع.
        </p>
      )}

      {list.entries.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-center text-text-muted">
          {filtered ? 'لا توجد رسائل تطابق هذه التصفية.' : 'لم تصل أي رسائل بعد.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {list.entries.map((entry) => (
            <li key={entry.id}>
              <FeedbackEntryCard
                entry={entry}
                showFeatured={manual}
                actions={
                  <>
                    {manual && (entry.eligibleForFeaturedReviews || entry.featured) && (
                      <PickFeaturedReviewButton entry={entry} />
                    )}
                    <HideFeedbackButton entry={entry} />
                    <DeleteFeedbackButton entry={entry} />
                  </>
                }
              />
            </li>
          ))}
        </ul>
      )}

      {list.pageCount > 1 && (
        <nav aria-label="صفحات الفيدباك" className="mt-6 flex items-center justify-center gap-3 text-sm">
          <PageLink page={list.page - 1} disabled={list.page <= 1} label="السابقة" icon={<ChevronRight size={16} />} />
          <span className="text-text-muted">
            صفحة {list.page} من {list.pageCount}
          </span>
          <PageLink
            page={list.page + 1}
            disabled={list.page >= list.pageCount}
            label="التالية"
            icon={<ChevronLeft size={16} />}
            iconAfter
          />
        </nav>
      )}
    </DashboardPage>
  )
}

function PageLink({
  page,
  disabled,
  label,
  icon,
  iconAfter,
}: {
  page: number
  disabled: boolean
  label: string
  icon: ReactNode
  iconAfter?: boolean
}) {
  const content = (
    <span
      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-semibold ${disabled ? 'border-border/40 text-text-muted/50' : 'border-border text-text hover:border-gold hover:text-gold'}`}
    >
      {!iconAfter && icon}
      {label}
      {iconAfter && icon}
    </span>
  )
  if (disabled) return <span aria-disabled="true">{content}</span>
  return (
    <Link from={Route.fullPath} search={(prev) => ({ ...prev, page: page > 1 ? page : undefined })}>
      {content}
    </Link>
  )
}
