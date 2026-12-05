import { createFileRoute } from '@tanstack/react-router'
import { DashboardPage } from '../../../components/Dashboard/DashboardPage'
import { FeedbackStatistics } from '../../../components/Dashboard/FeedbackStatistics'
import { getOverview } from '../../../server/overview.functions'

export const Route = createFileRoute('/admin/_dashboard/')({
  loader: () => getOverview(),
  component: OverviewPage,
})

function OverviewPage() {
  const { statistics } = Route.useLoaderData()
  return (
    <DashboardPage title="نظرة عامة">
      <div className="space-y-8">
        <section aria-labelledby="statistics-title">
          <h2 id="statistics-title" className="mb-3 text-lg font-bold text-text">
            إحصائيات الآراء
          </h2>
          <FeedbackStatistics statistics={statistics} />
        </section>
        {/* Selection Mode and the Featured Reviews preview go here (#11). */}
      </div>
    </DashboardPage>
  )
}
