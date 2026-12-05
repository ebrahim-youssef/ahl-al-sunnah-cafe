import { createFileRoute } from '@tanstack/react-router'
import { DashboardPage } from '../../../components/Dashboard/DashboardPage'
import { SignOutButton } from '../../../components/Dashboard/SignOutButton'

export const Route = createFileRoute('/admin/_dashboard/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  return (
    <DashboardPage title="الإعدادات">
      <div className="rounded-2xl border border-border/70 bg-card/40 p-5">
        <h2 className="mb-2 text-lg font-bold text-text">تسجيل الخروج</h2>
        <p className="mb-4 text-sm text-text-muted">إنهاء الجلسة على هذا الجهاز.</p>
        <SignOutButton />
      </div>
    </DashboardPage>
  )
}
