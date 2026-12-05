import { createServerFn } from '@tanstack/react-start'
import { getCafe } from './runtime'

/** Everything the public homepage shows, read fresh from D1 on every request. */
export const getHomePage = createServerFn({ method: 'GET' }).handler(async () => {
  const cafe = getCafe()
  const [menu, cafeDetails, featuredReviews] = await Promise.all([
    cafe.getPublicMenu(),
    cafe.getCafeDetails(),
    cafe.getFeaturedReviews(),
  ])
  return { menu, cafeDetails, featuredReviews }
})
