import { ChevronDown } from 'lucide-react'
import type { CafeDetails } from '../../server/cafe'

export function Hero({ cafeDetails }: { cafeDetails: CafeDetails }) {
  const scrollToMenu = () => {
    document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="home" className="relative flex min-h-[100svh] items-center overflow-hidden pt-[var(--header-height)]">
      <div className="absolute inset-0">
        <img
          src="/images/hero-coffee.jpg"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center"
          fetchPriority="high"
          decoding="async"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,15,11,0.88)_0%,rgba(22,15,11,0.72)_38%,rgba(22,15,11,0.45)_68%,rgba(22,15,11,0.62)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,15,11,0.25)_0%,rgba(22,15,11,0.05)_35%,rgba(22,15,11,0.55)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(221,166,108,0.12),transparent_55%)]" />
      </div>

      <div className="container-main relative px-4 py-16 md:px-6 md:py-24">
        <div className="max-w-2xl">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-bg/25 px-4 py-2 text-sm text-gold backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            مرحبًا بك في
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.2] text-text sm:text-5xl md:text-6xl lg:text-7xl">
            <span className="gold-gradient-text">{cafeDetails.heroTitle}</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-9 text-text-muted sm:text-xl md:text-2xl">
            {cafeDetails.heroSubtitle}
          </p>
          <p className="mt-5 max-w-lg text-sm leading-8 text-text-muted/90 sm:text-base">
            استمتع بتجربة قهوة راقية في أجواء دافئة وهادئة، حيث كل تفصيل صُمّم ليمنحك لحظة مميزة.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToMenu}
              className="inline-flex items-center gap-2 rounded-xl bg-gold px-7 py-3.5 text-sm font-bold text-[#1a120d] transition hover:bg-gold-light hover:shadow-[0_12px_30px_rgba(221,166,108,0.25)] sm:text-base"
            >
              اكتشف المنيو
              <ChevronDown size={18} />
            </button>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault()
                document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-bg/20 px-7 py-3.5 text-sm font-semibold text-text backdrop-blur-sm transition hover:border-gold/45 hover:text-gold sm:text-base"
            >
              تعرّف علينا
            </a>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-gold/60 hidden sm:block" aria-hidden="true">
        <div className="flex flex-col items-center gap-2">
          <span className="text-[11px] tracking-widest">اسحب للأسفل</span>
          <ChevronDown size={18} className="animate-bounce" />
        </div>
      </div>
    </section>
  )
}
