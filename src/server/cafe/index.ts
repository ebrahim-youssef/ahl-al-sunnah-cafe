import { createCafeContext, type CafeDeps } from './context'
import { cafeDetailsOperations } from './cafe-details'
import { featuredReviewsOperations } from './featured-reviews'
import { feedbackOperations } from './feedback'
import { feedbackModerationOperations } from './feedback-moderation'
import { menuOperations } from './menu'
import { ownerOperations } from './owner'

export type { CafeDeps, CafeSecrets, Clock } from './context'
export type { CafeDetails } from './cafe-details'
export type { FeaturedReview, SelectionMode } from './featured-reviews'
export type { FeedbackOrigin, FeedbackSubmission, FeedbackType, StoredFeedback, SubmitFeedbackResult } from './feedback'
export type { FeedbackEntry, FeedbackList, FeedbackListFilters, ModerationResult } from './feedback-moderation'
export type { PublicCategory, PublicMenu, PublicMenuItem } from './menu'
export type { OwnerSession, OwnerSetupInput, OwnerSetupResult, SignedInOwner, SignInInput, SignInResult } from './owner'

/**
 * The Café application module: every business rule of the café behind one object.
 * Each area (Menu, Café Details, ...) lives in its own file as `<area>Operations(ctx)`
 * and is spread in here, so operation names must be unique across areas.
 */
export function createCafe(deps: CafeDeps) {
  const ctx = createCafeContext(deps)
  return {
    ...menuOperations(ctx),
    ...cafeDetailsOperations(ctx),
    ...feedbackOperations(ctx),
    ...feedbackModerationOperations(ctx),
    ...featuredReviewsOperations(ctx),
    ...ownerOperations(ctx),
  }
}

export type Cafe = ReturnType<typeof createCafe>
