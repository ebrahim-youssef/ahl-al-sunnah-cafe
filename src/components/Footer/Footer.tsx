import { Coffee, MessageCircle } from 'lucide-react'
import type { CafeDetails } from '../../server/cafe'
import { FacebookIcon, InstagramIcon } from '../icons/BrandIcons'

const quickLinks = [
  { label: 'الرئيسية', href: '#home' },
  { label: 'المنيو', href: '#menu' },
  { label: 'عن الكافيه', href: '#about' },
  { label: 'فيدباك', href: '#feedback' },
  { label: 'تواصل معنا', href: '#contact' },
]

export function Footer({ cafeDetails }: { cafeDetails: CafeDetails }) {
  const year = new Date().getFullYear()
  const socials = [
    { label: 'WhatsApp', href: cafeDetails.whatsapp, icon: MessageCircle },
    { label: 'Facebook', href: cafeDetails.facebook, icon: FacebookIcon },
    { label: 'Instagram', href: cafeDetails.instagram, icon: InstagramIcon },
  ].filter((s) => s.href)

  const go = (href: string) => {
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <footer className="border-t border-border/50 bg-[linear-gradient(180deg,#1a110d_0%,#120c09_100%)]">
      <div className="container-main px-4 py-12 md:px-6 md:py-14">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr] md:gap-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-card/70 text-gold">
                <Coffee size={20} strokeWidth={1.8} />
              </span>
              <div>
                <p className="text-xl font-bold text-text">{cafeDetails.name}</p>
                <p className="text-xs text-gold/75">Ahl Al-Sunnah Café</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-7 text-text-muted">
              {cafeDetails.tagline && `${cafeDetails.tagline}. `}نسعد بزيارتكم ونحرص على تقديم تجربة راقية تناسب كل لحظة.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold tracking-wide text-gold">روابط سريعة</h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault()
                      go(link.href)
                    }}
                    className="text-sm text-text-muted transition hover:text-gold"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold tracking-wide text-gold">تابعنا</h3>
            {socials.length > 0 ? (
              <div className="flex items-center gap-3">
                {socials.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-card/40 text-text-muted transition hover:border-gold/50 hover:text-gold"
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-7 text-text-muted">
                ستتم إضافة روابط التواصل الاجتماعي هنا عند توفرها.
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-6 text-center text-xs text-text-muted/80 sm:flex-row sm:text-right">
          <p>© {year} {cafeDetails.name}. جميع الحقوق محفوظة.</p>
          <p>صُنع بعناية لتجربة رقمية راقية.</p>
        </div>
      </div>
    </footer>
  )
}
