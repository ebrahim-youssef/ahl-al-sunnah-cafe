import { createServerFn } from '@tanstack/react-start'
import type { FeedbackListFilters } from './cafe'
import { requireOwner } from './owner-auth'

// Dashboard Feedback list and moderation. Every function refuses anyone but the Owner; the Café
// module checks the (untrusted) filters and ids itself.

const toId = (data: { id: number }) => ({ id: Number(data?.id) })

export const getFeedbackList = createServerFn({ method: 'GET' })
  .middleware([requireOwner])
  .validator((data: FeedbackListFilters) => ({ type: data?.type, rating: data?.rating, page: data?.page }))
  .handler(async ({ data, context }) => ({
    ...(await context.cafe.listFeedback(data)),
    // The Manual-mode pick control only shows in Manual mode.
    selectionMode: await context.cafe.getSelectionMode(),
  }))

export const hideFeedback = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator(toId)
  .handler(({ data, context }) => context.cafe.hideFeedback(data.id))

export const unhideFeedback = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator(toId)
  .handler(({ data, context }) => context.cafe.unhideFeedback(data.id))

export const deleteFeedback = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator(toId)
  .handler(({ data, context }) => context.cafe.deleteFeedback(data.id))
