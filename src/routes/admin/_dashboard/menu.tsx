import { createFileRoute } from '@tanstack/react-router'
import { ComingSoon, DashboardPage } from '../../../components/Dashboard/DashboardPage'

export const Route = createFileRoute('/admin/_dashboard/menu')({
  component: MenuPage,
})

function MenuPage() {
  return (
    <DashboardPage title="المنيو">
      <ComingSoon />
    </DashboardPage>
  )
}
