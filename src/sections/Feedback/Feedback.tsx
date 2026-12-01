import { FeedbackForm } from '../../components/FeedbackForm/FeedbackForm'
import { useInView } from '../../hooks/useInView'

export function Feedback() {
  const { ref, visible } = useInView<HTMLDivElement>()

  return (
    <section id="feedback" className="section-padding bg-[linear-gradient(180deg,#1b120d_0%,#160f0b_100%)]">
      <div className="container-main">
        <div
          ref={ref}
          className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-12 transition-all duration-700 ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="order-2 lg:order-1">
            <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-gold/80">رأيك يهمنا</p>
            <h2 className="text-3xl font-extrabold text-text sm:text-4xl md:text-5xl">فيدباك</h2>
            <p className="mt-4 max-w-xl text-sm leading-8 text-text-muted sm:text-base">
              رأيك يهمنا .. شاركنا اقتراحك أو شكواك لنستمر في تحسين تجربتك.
            </p>

            <div className="mt-8 relative hidden sm:block">
              <div className="absolute -inset-3 rounded-[2rem] border border-gold/10" aria-hidden="true" />
              <img
                src="./images/feedback.jpg"
                alt="شاركنا رأيك"
                loading="lazy"
                decoding="async"
                className="relative w-full rounded-[1.5rem] border border-border/50 object-cover aspect-[16/10] shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
              />
              <div className="absolute inset-0 rounded-[1.5rem] bg-gradient-to-t from-bg/30 to-transparent" />
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <FeedbackForm />
          </div>
        </div>
      </div>
    </section>
  )
}
