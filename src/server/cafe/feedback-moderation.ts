import { and, count, desc, eq, getTableColumns, sql } from 'drizzle-orm'
import { featuredPick, feedback, feedbackTypes } from '../schema'
import type { CafeContext } from './context'
import { featuredReviewIds, isEligibleForFeaturedReviews } from './featured-reviews'
import type { FeedbackType, StoredFeedback } from './feedback'

/** How many Feedback the Dashboard lists per page. */
export const FEEDBACK_PAGE_SIZE = 20

/** One Feedback as the Owner sees it in the Dashboard. Never carries the Visitor's IP. */
export interface FeedbackEntry extends StoredFeedback {
  /** General Feedback with Publishing Consent, not Hidden: it may become a Featured Review. */
  eligibleForFeaturedReviews: boolean
  /** One of the Owner's Manual picks (kept even while Hidden). */
  picked: boolean
  /** Among the Featured Reviews the site shows right now, in either Selection Mode. */
  shownOnSite: boolean
}

/** What the Owner asks the Feedback list for. Arrives untrusted from the browser. */
export interface FeedbackListFilters {
  /** 1-based; nonsense becomes 1 and a page past the end becomes the last page. */
  page?: number
  /** Only this Feedback Type; anything else lists every type. */
  type?: FeedbackType | null
  /** Only Feedback with exactly this many stars (1 to 5); anything else ignores the Rating. */
  rating?: number | null
}

/** Outcome of a moderation action; `message` is Arabic text to show the Owner. */
export type ModerationResult = { ok: true } | { ok: false; message: string }

const NOT_FOUND: ModerationResult = { ok: false, message: 'لم يتم العثور على هذه الرسالة. ربما حُذفت.' }

/** One page of the Owner's Feedback list, newest first. */
export interface FeedbackList {
  entries: FeedbackEntry[]
  /** 1-based. */
  page: number
  /** Always at least 1, so an empty list still has a page. */
  pageCount: number
  /** How many Feedback match the filters, across all pages. */
  total: number
}

export function feedbackModerationOperations({ db }: CafeContext) {
  async function setHidden(id: number, hidden: boolean): Promise<ModerationResult> {
    // A Manual pick stays: Hidden Feedback is left off the site at read time and comes back when shown again.
    const updated = await db.update(feedback).set({ hidden }).where(eq(feedback.id, id)).returning({ id: feedback.id })
    return updated.length ? { ok: true } : NOT_FOUND
  }

  return {
    /** The Owner's Feedback list: newest first, FEEDBACK_PAGE_SIZE per page. */
    async listFeedback(filters: FeedbackListFilters = {}): Promise<FeedbackList> {
      const matching = matchingFilters(filters)
      const [{ total }] = await db.select({ total: count() }).from(feedback).where(matching)
      const pageCount = Math.max(1, Math.ceil(total / FEEDBACK_PAGE_SIZE))
      const page = Math.min(asPageNumber(filters.page), pageCount)
      const rows = await db
        .select({
          ...getTableColumns(feedback),
          eligibleForFeaturedReviews: sql`(${isEligibleForFeaturedReviews})`.mapWith(Boolean),
          picked: sql`(${featuredPick.id} IS NOT NULL)`.mapWith(Boolean),
        })
        .from(feedback)
        .leftJoin(featuredPick, eq(featuredPick.feedbackId, feedback.id))
        .where(matching)
        .orderBy(desc(feedback.createdAt), desc(feedback.id))
        .limit(FEEDBACK_PAGE_SIZE)
        .offset((page - 1) * FEEDBACK_PAGE_SIZE)
      const shown = await featuredReviewIds(db)
      const entries = rows.map((row) => ({ ...row, shownOnSite: shown.has(row.id) }))
      return { entries, page, pageCount, total }
    },

    /** Marks Feedback as Hidden, so it can never become a Featured Review. */
    hideFeedback: (id: number) => setHidden(id, true),

    /** Removes the Hidden mark again. */
    unhideFeedback: (id: number) => setHidden(id, false),

    /** Permanently deletes Feedback (the Dashboard asks the Owner to confirm first). */
    async deleteFeedback(id: number): Promise<ModerationResult> {
      const deleted = await db.delete(feedback).where(eq(feedback.id, id)).returning({ id: feedback.id })
      return deleted.length ? { ok: true } : NOT_FOUND
    },
  }
}

const asPageNumber = (page: unknown) => (Number.isInteger(page) && (page as number) >= 1 ? (page as number) : 1)

/** Filters that make no sense (unknown type, Rating outside 1 to 5) are ignored. */
function matchingFilters({ type, rating }: FeedbackListFilters) {
  const typeIsKnown = feedbackTypes.includes(type as FeedbackType)
  const ratingIsValid = Number.isInteger(rating) && (rating as number) >= 1 && (rating as number) <= 5
  return and(
    typeIsKnown ? eq(feedback.type, type as FeedbackType) : undefined,
    ratingIsValid ? eq(feedback.rating, rating as number) : undefined,
  )
}
