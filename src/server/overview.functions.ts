import { createServerFn } from '@tanstack/react-start'
import { requireOwner } from './owner-auth'

/** Everything the Dashboard Overview shows. Owner only. */
export const getOverview = createServerFn({ method: 'GET' })
  .middleware([requireOwner])
  .handler(async ({ context }) => ({
    statistics: await context.cafe.getFeedbackStatistics(),
    selectionMode: await context.cafe.getSelectionMode(),
    featuredReviews: await context.cafe.getFeaturedReviews(),
  }))
