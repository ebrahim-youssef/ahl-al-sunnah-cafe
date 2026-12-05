import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon, DashboardPage } from '../../../components/Dashboard/DashboardPage'

export const Route = createFileRoute('/admin/_dashboard/feedback')({
  component: FeedbackPage,
})

function FeedbackPage() {
  return (
    <DashboardPage title="الفيدباك">
      <ComingSoon />
    </DashboardPage>
  )
}
