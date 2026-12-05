import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'
import { DashboardBottomNav, DashboardSideNav } from '../../components/Dashboard/DashboardNav'
import { getDashboardGate, getSignedInOwner } from '../../server/owner.functions'

/**
 * The protected Dashboard layout: every route in `admin/_dashboard/` renders inside it.
 * `beforeLoad` sends the browser to Owner Setup or sign-in (UX only); the real protection is
 * `requireOwner` on every Dashboard server function, including `getSignedInOwner` below.
 */
export const Route = createFileRoute('/admin/_dashboard')({
  head: () => ({ meta: [{ title: 'لوحة التحكم | كافيه أهل السنة' }, { name: 'robots', content: 'noindex' }] }),
  beforeLoad: async () => {
    const gate = await getDashboardGate()
    if (gate.setupOpen) throw redirect({ to: '/admin/setup' })
    if (!gate.owner) throw redirect({ to: '/admin/sign-in' })
  },
  loader: () => getSignedInOwner(),
  component: DashboardLayout,
})

function DashboardLayout() {
  const owner = Route.useLoaderData()
  return (
    <div className="flex min-h-screen">
      <DashboardSideNav ownerEmail={owner.email} />
      <main className="flex-1 px-4 pt-6 pb-28 md:px-8 lg:pb-10">
        <Outlet />
      </main>
      <DashboardBottomNav />
    </div>
  )
}
