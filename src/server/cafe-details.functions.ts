import { createServerFn } from '@tanstack/react-start'
import type { CafeDetails } from './cafe'
import { requireOwner } from './owner-auth'

/** The current Café Details, for the Dashboard editor. */
export const getCafeDetailsForEditing = createServerFn({ method: 'GET' })
  .middleware([requireOwner])
  .handler(({ context }) => context.cafe.getCafeDetails())

/** Saves the Owner's edits; the Café module validates every field. */
export const updateCafeDetails = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: CafeDetails) => data)
  .handler(({ data, context }) => context.cafe.updateCafeDetails(data))
