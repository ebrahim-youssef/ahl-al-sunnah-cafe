import { useInView } from '../../hooks/useInView'

export function About() {
  const { ref, visible } = useInView<HTMLDivElement>()

  return (
    <section id="about" className="section-padding bg-bg">
      <div className="container-main">
        <div
          ref={ref}
          className={`grid items-center gap-10 md:grid-cols-2 md:gap-12 transition-all duration-700 ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="relative">
            <div className="absolute -inset-3 rounded-[2rem] border border-gold/15 bg-gold/5" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[1.5rem] border border-border/50 shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
              <img
                src="./images/about-cafe.jpg"
                alt="أجواء كافيه أهل السنة"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover aspect-[4/4.5] md:aspect-[4/5]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg/35 to-transparent" />
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-gold/80">من نحن</p>
            <h2 className="text-3xl font-extrabold text-text sm:text-4xl md:text-5xl">
              عن <span className="gold-gradient-text">كافيه أهل السنة</span>
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-8 text-text-muted sm:text-base">
              <p>
                مساحة مخصصة لنص تعريفي عن الكافيه يمكن إضافته لاحقًا ليعكس قصة المكان وروحه والقيمة التي يقدمها لزواره.
              </p>
              <p>
                نحرص على أن تكون التجربة هنا مريحة وبسيطة، من لحظة تصفح المنيو وحتى مشاركة رأيك معنا.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { value: 'قهوة', label: 'مختارة بعناية' },
                { value: 'أجواء', label: 'دافئة ومريحة' },
                { value: 'تجربة', label: 'تستحق الزيارة' },
              ].map((item) => (
                <div key={item.value} className="rounded-xl border border-border/50 bg-card/25 px-3 py-4 text-center">
                  <p className="text-base font-bold text-gold sm:text-lg">{item.value}</p>
                  <p className="mt-1 text-[11px] leading-5 text-text-muted sm:text-xs">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
