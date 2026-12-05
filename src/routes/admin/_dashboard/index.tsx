import { createFileRoute } from '@tanstack/react-router'
import { DashboardPage } from '../../../components/Dashboard/DashboardPage'
import { FeaturedReviewsPreview, SelectionModeSwitch } from '../../../components/Dashboard/FeaturedReviewsControls'
import { FeedbackStatistics } from '../../../components/Dashboard/FeedbackStatistics'
import { getOverview } from '../../../server/overview.functions'

export const Route = createFileRoute('/admin/_dashboard/')({
  loader: () => getOverview(),
  component: OverviewPage,
})

function OverviewPage() {
  const { statistics, selectionMode, featuredReviews } = Route.useLoaderData()
  return (
    <DashboardPage title="نظرة عامة">
      <div className="space-y-8">
        <section aria-labelledby="statistics-title">
          <h2 id="statistics-title" className="mb-3 text-lg font-bold text-text">
            إحصائيات الآراء
          </h2>
          <FeedbackStatistics statistics={statistics} />
        </section>
        <section aria-labelledby="selection-mode-title">
          <h2 id="selection-mode-title" className="mb-3 text-lg font-bold text-text">
            طريقة اختيار الآراء المميزة
          </h2>
          <SelectionModeSwitch selectionMode={selectionMode} />
        </section>
        <section aria-labelledby="featured-preview-title">
          <h2 id="featured-preview-title" className="mb-3 text-lg font-bold text-text">
            الآراء المميزة في الموقع الآن
          </h2>
          <FeaturedReviewsPreview selectionMode={selectionMode} reviews={featuredReviews} />
        </section>
      </div>
    </DashboardPage>
  )
}
