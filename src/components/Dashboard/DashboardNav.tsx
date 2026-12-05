import { Link } from '@tanstack/react-router'
import { Coffee, LayoutDashboard, MessageSquareText, Settings, Store, UtensilsCrossed, type LucideIcon } from 'lucide-react'

interface NavEntry {
  to: '/admin' | '/admin/feedback' | '/admin/menu' | '/admin/cafe-details' | '/admin/settings'
  label: string
  icon: LucideIcon
}

/** Every Dashboard section, in navigation order. */
const entries: NavEntry[] = [
  { to: '/admin', label: 'نظرة عامة', icon: LayoutDashboard },
  { to: '/admin/feedback', label: 'الفيدباك', icon: MessageSquareText },
  { to: '/admin/menu', label: 'المنيو', icon: UtensilsCrossed },
  { to: '/admin/cafe-details', label: 'بيانات الكافيه', icon: Store },
  { to: '/admin/settings', label: 'الإعدادات', icon: Settings },
]

const activeOptions = (to: NavEntry['to']) => ({ exact: to === '/admin' })

/** Side navigation, shown on large screens only. */
export function DashboardSideNav({ ownerEmail }: { ownerEmail: string }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-l border-border/60 bg-bg-secondary px-4 py-6 lg:flex">
      <div className="mb-8 flex items-center gap-3 px-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-card/70 text-gold">
          <Coffee size={18} strokeWidth={1.8} />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="font-bold text-text">لوحة التحكم</span>
          <span className="truncate text-xs text-text-muted" dir="ltr">
            {ownerEmail}
          </span>
        </span>
      </div>
      <nav aria-label="أقسام لوحة التحكم" className="flex flex-col gap-1">
        {entries.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={activeOptions(to)}
            className="group rounded-xl transition-colors hover:bg-card/60 data-[status=active]:bg-card"
          >
            {/* Colour lives on the inner span: the global `a { color: inherit }` in styles.css is
                unlayered, so it beats Tailwind colour utilities on the <a> itself. */}
            <span className="flex items-center gap-3 px-3 py-2.5 text-text-muted group-hover:text-text group-data-[status=active]:text-gold">
              <Icon size={20} strokeWidth={1.8} />
              <span className="font-semibold">{label}</span>
            </span>
          </Link>
        ))}
      </nav>
    </aside>
  )
}

/** Bottom navigation, shown on phones and tablets only. */
export function DashboardBottomNav() {
  return (
    <nav
      aria-label="أقسام لوحة التحكم"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-bg-secondary/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {entries.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={activeOptions(to)}
              className="group block"
            >
              <span className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[0.7rem] font-semibold text-text-muted transition-colors group-data-[status=active]:text-gold">
                <Icon size={22} strokeWidth={1.8} />
                <span className="leading-tight">{label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
