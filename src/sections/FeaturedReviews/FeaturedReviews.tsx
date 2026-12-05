import { Quote, Star } from 'lucide-react'
import { useInView } from '../../hooks/useInView'
import type { FeaturedReview } from '../../server/cafe'

/** «آراء زوارنا»: the Featured Reviews, between About and Feedback. Not rendered when there are none. */
export function FeaturedReviews({ reviews }: { reviews: FeaturedReview[] }) {
  const { ref, visible } = useInView<HTMLDivElement>()
  if (reviews.length === 0) return null

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="section-padding bg-[linear-gradient(180deg,#160f0b_0%,#1b120d_100%)]"
    >
      <div className="container-main">
        <div ref={ref} className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-gold/80">آراء زوارنا</p>
            <h2 id="reviews-title" className="text-3xl font-extrabold text-text sm:text-4xl md:text-5xl">
              ماذا يقولون <span className="gold-gradient-text">عنا</span>
            </h2>
          </div>

          <ul className="flex flex-wrap justify-center gap-5">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="relative flex w-full flex-col rounded-2xl border border-border/50 bg-card/25 p-6 sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)]"
              >
                <Quote size={28} className="absolute top-5 left-5 text-gold/20" aria-hidden="true" />
                <div className="flex items-center gap-0.5" role="img" aria-label={`التقييم ${review.rating} من 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={18}
                      strokeWidth={1.5}
                      className={n <= review.rating ? 'fill-gold text-gold' : 'text-border'}
                    />
                  ))}
                </div>
                <p className="mt-4 flex-1 text-sm leading-8 text-text sm:text-base">{review.message}</p>
                <div className="mt-5 flex items-center justify-between border-t border-border/40 pt-4 text-sm">
                  <span className="font-bold text-gold">{review.firstName}</span>
                  <span className="text-xs text-text-muted">{review.monthYear}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
