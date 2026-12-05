import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon, DashboardPage } from '../../../components/Dashboard/DashboardPage'

export const Route = createFileRoute('/admin/_dashboard/')({
  component: OverviewPage,
})

function OverviewPage() {
  return (
    <DashboardPage title="نظرة عامة">
      <ComingSoon />
    </DashboardPage>
  )
}
