import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { CafeDetails } from '../../server/cafe'
import { FacebookIcon, InstagramIcon } from '../../components/icons/BrandIcons'
import { useInView } from '../../hooks/useInView'

function InfoRow({ icon: Icon, label, value, href }: { icon: typeof Phone; label: string; value: string; href?: string }) {
  const content = (
    <div className="flex items-start gap-4 rounded-xl border border-border/50 bg-card/20 p-4 transition hover:border-gold/30">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
        <Icon size={19} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-gold/80">{label}</p>
        <p className="mt-1 text-sm leading-7 text-text break-words">{value || 'سيتم إضافته عند توفره'}</p>
      </div>
    </div>
  )
  if (href && value) {
    return <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined} className="block">{content}</a>
  }
  return content
}

export function Contact({ cafeDetails }: { cafeDetails: CafeDetails }) {
  const { ref, visible } = useInView<HTMLDivElement>()
  const phoneHref = cafeDetails.phone ? `tel:${cafeDetails.phone.replace(/\s+/g, '')}` : undefined

  return (
    <section id="contact" className="section-padding bg-bg">
      <div className="container-main">
        <div ref={ref} className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-gold/80">تواصل معنا</p>
            <h2 className="text-3xl font-extrabold text-text sm:text-4xl md:text-5xl">
              نسعد <span className="gold-gradient-text">بتواصلك</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-text-muted sm:text-base">
              لأي استفسار أو ملاحظة، يمكنك التواصل معنا عبر القنوات المتاحة أدناه.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoRow icon={MapPin} label="العنوان" value={cafeDetails.address} />
            <InfoRow icon={Phone} label="رقم الهاتف" value={cafeDetails.phone} href={phoneHref} />
            <InfoRow icon={MessageCircle} label="واتساب" value={cafeDetails.whatsapp ? 'تواصل عبر واتساب' : ''} href={cafeDetails.whatsapp} />
            <InfoRow icon={Clock} label="مواعيد العمل" value={cafeDetails.workingHours} />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {cafeDetails.facebook && (
              <a href={cafeDetails.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-card/25 px-5 py-3 text-sm font-semibold text-text-muted transition hover:border-gold/40 hover:text-gold">
                <FacebookIcon width={18} height={18} /> Facebook
              </a>
            )}
            {cafeDetails.instagram && (
              <a href={cafeDetails.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-card/25 px-5 py-3 text-sm font-semibold text-text-muted transition hover:border-gold/40 hover:text-gold">
                <InstagramIcon width={18} height={18} /> Instagram
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
