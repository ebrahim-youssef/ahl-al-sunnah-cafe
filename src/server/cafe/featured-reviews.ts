import { and, desc, eq } from 'drizzle-orm'
import { SETTINGS_ID, feedback, selectionModes, settings } from '../schema'
import type { CafeContext, Db } from './context'

/** At most this many Featured Reviews are shown at a time. */
export const FEATURED_REVIEWS_LIMIT = 5
/** Messages longer than about this many characters are trimmed for the homepage. */
export const FEATURED_MESSAGE_MAX_LENGTH = 200
/** Shown when the Visitor gave no name. */
export const ANONYMOUS_NAME = 'زائر'

/** `automatic` or `manual`. */
export type SelectionMode = (typeof selectionModes)[number]

/** The public projection of a Featured Review. Never carries the phone or the full name. */
export interface FeaturedReview {
  id: number
  /** The Visitor's first name, or «زائر». */
  firstName: string
  rating: number
  /** Trimmed to about 200 characters. */
  message: string
  /** Arabic month and year the Feedback was sent, e.g. «مارس 2026». */
  monthYear: string
}

/** Eligible for Featured Reviews: General Feedback with Publishing Consent, not Hidden. */
export const isEligibleForFeaturedReviews = and(
  eq(feedback.type, 'general'),
  eq(feedback.publishingConsent, true),
  eq(feedback.hidden, false),
)

const featuredColumns = {
  id: feedback.id,
  name: feedback.name,
  rating: feedback.rating,
  message: feedback.message,
  createdAt: feedback.createdAt,
}

type FeaturedRow = { id: number; name: string; rating: number | null; message: string; createdAt: Date }

/**
 * How each Selection Mode chooses the Featured Reviews, best first, at most FEATURED_REVIEWS_LIMIT.
 * Every selector must only return eligible Feedback (see isEligibleForFeaturedReviews).
 */
const selectors: Record<SelectionMode, (db: Db) => Promise<FeaturedRow[]>> = {
  /** Highest Rating, then newest. */
  automatic: (db) =>
    db
      .select(featuredColumns)
      .from(feedback)
      .where(isEligibleForFeaturedReviews)
      .orderBy(desc(feedback.rating), desc(feedback.createdAt), desc(feedback.id))
      .limit(FEATURED_REVIEWS_LIMIT),
  // The Owner's picks arrive with Manual mode (#11): eligible picks in pick order, no top-up.
  // Until then there are no picks, so Manual mode shows nothing.
  manual: async () => [],
}

export function featuredReviewsOperations({ db }: CafeContext) {
  return {
    /** What the homepage shows: up to five Featured Reviews, chosen by the current Selection Mode. */
    async getFeaturedReviews(): Promise<FeaturedReview[]> {
      const [row] = await db
        .select({ selectionMode: settings.selectionMode })
        .from(settings)
        .where(eq(settings.id, SETTINGS_ID))
      const rows = await selectors[row?.selectionMode ?? 'automatic'](db)
      return rows.map(toFeaturedReview)
    },
  }
}

function toFeaturedReview(row: FeaturedRow): FeaturedReview {
  return {
    id: row.id,
    firstName: firstNameOf(row.name),
    rating: row.rating ?? 0,
    message: trimMessage(row.message),
    monthYear: monthYearOf(row.createdAt),
  }
}

function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] || ANONYMOUS_NAME
}

function trimMessage(message: string): string {
  if (message.length <= FEATURED_MESSAGE_MAX_LENGTH) return message
  const cut = message.slice(0, FEATURED_MESSAGE_MAX_LENGTH)
  // Prefer ending on a whole word, unless that would lose too much.
  const lastSpace = cut.search(/\s\S*$/)
  const ending = lastSpace >= FEATURED_MESSAGE_MAX_LENGTH * 0.75 ? cut.slice(0, lastSpace) : cut
  return `${ending.trimEnd()}…`
}

const monthYearFormat = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  month: 'long',
  year: 'numeric',
  timeZone: 'Africa/Cairo',
})

function monthYearOf(date: Date): string {
  return monthYearFormat.format(date)
}
