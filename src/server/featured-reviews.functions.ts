import { createServerFn } from '@tanstack/react-start'
import type { SelectionMode } from './cafe'
import { requireOwner } from './owner-auth'

// Dashboard control of the Featured Reviews. Owner only; the Café module checks the
// (untrusted) mode and ids itself.

const toId = (data: { id: number }) => ({ id: Number(data?.id) })

export const setSelectionMode = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: { mode: SelectionMode }) => ({ mode: data?.mode }))
  .handler(({ data, context }) => context.cafe.setSelectionMode(data.mode))

export const pickFeaturedReview = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator(toId)
  .handler(({ data, context }) => context.cafe.pickFeaturedReview(data.id))

export const unpickFeaturedReview = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator(toId)
  .handler(({ data, context }) => context.cafe.unpickFeaturedReview(data.id))
