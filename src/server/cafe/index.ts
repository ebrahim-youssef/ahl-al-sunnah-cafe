import { createCafeContext, type CafeDeps } from './context'
import { cafeDetailsOperations } from './cafe-details'
import { featuredReviewsOperations } from './featured-reviews'
import { feedbackStatisticsOperations } from './feedback-statistics'
import { feedbackOperations } from './feedback'
import { feedbackModerationOperations } from './feedback-moderation'
import { menuOperations } from './menu'
import { menuEditingOperations } from './menu-editing'
import { ownerOperations } from './owner'
import { ownerPasswordOperations } from './owner-password'

export type { CafeDeps, CafeSecrets, Clock } from './context'
export type { CafeDetails, UpdateCafeDetailsResult } from './cafe-details'
export type { FeaturedReview, FeaturedReviewsResult, SelectionMode } from './featured-reviews'
export type { FeedbackStatistics, Star } from './feedback-statistics'
export type { FeedbackOrigin, FeedbackSubmission, FeedbackType, StoredFeedback, SubmitFeedbackResult } from './feedback'
export type { FeedbackEntry, FeedbackList, FeedbackListFilters, ModerationResult } from './feedback-moderation'
export type { PublicCategory, PublicMenu, PublicMenuItem } from './menu'
export type { CategoryInput, EditedCategory, EditedMenuItem, MenuEditResult, MenuItemInput, MoveDirection } from './menu-editing'
export type { ChangePasswordInput, ChangePasswordResult } from './owner-password'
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
    ...menuEditingOperations(ctx),
    ...cafeDetailsOperations(ctx),
    ...feedbackOperations(ctx),
    ...feedbackModerationOperations(ctx),
    ...featuredReviewsOperations(ctx),
    ...feedbackStatisticsOperations(ctx),
    ...ownerOperations(ctx),
    ...ownerPasswordOperations(ctx),
  }
}

export type Cafe = ReturnType<typeof createCafe>
