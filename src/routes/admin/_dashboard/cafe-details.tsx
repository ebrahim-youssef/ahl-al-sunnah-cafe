import { createFileRoute } from '@tanstack/react-router'
import { CafeDetailsForm } from '../../../components/Dashboard/CafeDetailsForm'
import { DashboardPage } from '../../../components/Dashboard/DashboardPage'
import { getCafeDetailsForEditing } from '../../../server/cafe-details.functions'

export const Route = createFileRoute('/admin/_dashboard/cafe-details')({
  loader: () => getCafeDetailsForEditing(),
  component: CafeDetailsPage,
})

function CafeDetailsPage() {
  const cafeDetails = Route.useLoaderData()
  return (
    <DashboardPage title="بيانات الكافيه">
      <p className="-mt-3 mb-6 text-sm text-text-muted">تظهر التغييرات على الموقع فور الحفظ.</p>
      <CafeDetailsForm cafeDetails={cafeDetails} />
    </DashboardPage>
  )
}
