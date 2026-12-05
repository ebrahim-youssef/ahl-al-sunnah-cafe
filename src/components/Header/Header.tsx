import { useEffect, useState } from 'react'
import { Coffee, Menu, X } from 'lucide-react'
import type { CafeDetails } from '../../server/cafe'

const navItems = [
  { label: 'الرئيسية', href: '#home' },
  { label: 'المنيو', href: '#menu' },
  { label: 'عن الكافيه', href: '#about' },
  { label: 'فيدباك', href: '#feedback' },
  { label: 'تواصل معنا', href: '#contact' },
]

export function Header({ cafeDetails }: { cafeDetails: CafeDetails }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const handleNav = (href: string) => {
    setOpen(false)
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled || open
            ? 'bg-bg/92 backdrop-blur-md border-b border-border/60 shadow-[0_8px_30px_rgba(0,0,0,0.25)]'
            : 'bg-gradient-to-b from-bg/85 to-transparent'
        }`}
      >
        <div className="container-main flex h-[var(--header-height)] items-center justify-between px-4 md:px-6">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault()
              handleNav('#home')
            }}
            className="flex items-center gap-3"
            aria-label={cafeDetails.name}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-card/70 text-gold shadow-[inset_0_1px_0_rgba(240,189,135,0.15)]">
              <Coffee size={20} strokeWidth={1.8} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-lg font-bold text-text md:text-xl">{cafeDetails.name}</span>
              <span className="mt-1 text-[11px] tracking-wide text-gold/80">Ahl Al-Sunnah Café</span>
            </span>
          </a>

          <nav className="hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleNav(item.href)
                }}
                className="rounded-lg px-3 py-2 text-sm font-medium text-text-muted transition hover:text-gold hover:bg-gold/5"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border/70 bg-card/50 text-text transition hover:border-gold/50 hover:text-gold md:hidden"
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 bg-bg/96 backdrop-blur-lg transition-all duration-300 md:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0 pointer-events-none'
        }`}
      >
        <nav
          className="container-main flex h-full flex-col px-6 pt-28 pb-10"
          aria-label="قائمة الهاتف"
        >
          <div className="flex flex-col gap-2">
            {navItems.map((item, i) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleNav(item.href)
                }}
                className="flex items-center justify-between rounded-xl border border-border/40 bg-card/30 px-4 py-4 text-base font-medium text-text transition hover:border-gold/40 hover:text-gold"
                style={{ transitionDelay: open ? `${i * 30}ms` : '0ms' }}
              >
                <span>{item.label}</span>
                <span className="text-gold/50">‹</span>
              </a>
            ))}
          </div>
          <div className="mt-auto rounded-2xl border border-gold/20 bg-card/30 p-5 text-center">
            <p className="text-sm text-text-muted">{cafeDetails.tagline}</p>
          </div>
        </nav>
      </div>
    </>
  )
}
