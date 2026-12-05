import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon, DashboardPage } from '../../../components/Dashboard/DashboardPage'

export const Route = createFileRoute('/admin/_dashboard/cafe-details')({
  component: CafeDetailsPage,
})

function CafeDetailsPage() {
  return (
    <DashboardPage title="بيانات الكافيه">
      <ComingSoon />
    </DashboardPage>
  )
}
