import { and, asc, desc, eq, sql } from 'drizzle-orm'
import { SETTINGS_ID, featuredPick, feedback, selectionModes, settings } from '../schema'
import type { CafeContext, Db } from './context'
import { FEEDBACK_NOT_FOUND, type ActionResult } from './result'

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

/** Joins Feedback to its Manual pick, if any: `.leftJoin(featuredPick, isPickOf)`. */
export const isPickOf = eq(featuredPick.feedbackId, feedback.id)

/** Where Feedback stands for Featured Reviews; select from `feedback` left-joined with `featuredPick` on `isPickOf`. */
export const featuredStatusColumns = {
  eligibleForFeaturedReviews: sql`(${isEligibleForFeaturedReviews})`.mapWith(Boolean),
  picked: sql`(${featuredPick.id} IS NOT NULL)`.mapWith(Boolean),
}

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
  /** The Owner's picks, in pick order, with no top-up. */
  manual: (db) =>
    db
      .select(featuredColumns)
      .from(featuredPick)
      .innerJoin(feedback, isPickOf)
      .where(isEligibleForFeaturedReviews)
      .orderBy(asc(featuredPick.id))
      .limit(FEATURED_REVIEWS_LIMIT),
}

const UNKNOWN_MODE: ActionResult = { ok: false, message: 'طريقة الاختيار غير معروفة.' }
const NOT_ELIGIBLE: ActionResult = {
  ok: false,
  message: 'لا يمكن تمييز هذه الرسالة: يجب أن تكون رأيًا عامًا وافق صاحبه على نشره، وغير مخفية.',
}
const TOO_MANY_PICKS: ActionResult = {
  ok: false,
  message: 'يمكنك اختيار خمسة آراء مميزة كحد أقصى. ألغِ تمييز رأي آخر أولًا.',
}

async function readSelectionMode(db: Db): Promise<SelectionMode> {
  const [row] = await db
    .select({ selectionMode: settings.selectionMode })
    .from(settings)
    .where(eq(settings.id, SETTINGS_ID))
  return row?.selectionMode ?? 'automatic'
}

/** The Feedback the site shows as Featured Reviews right now, best first. */
async function selectFeaturedRows(db: Db): Promise<FeaturedRow[]> {
  return selectors[await readSelectionMode(db)](db)
}

/** Ids of the Feedback the site shows as Featured Reviews right now, in either Selection Mode. */
export async function featuredReviewIds(db: Db): Promise<Set<number>> {
  return new Set((await selectFeaturedRows(db)).map((row) => row.id))
}

export function featuredReviewsOperations({ db }: CafeContext) {
  return {
    /** What the homepage shows: up to five Featured Reviews, chosen by the current Selection Mode. */
    async getFeaturedReviews(): Promise<FeaturedReview[]> {
      return (await selectFeaturedRows(db)).map(toFeaturedReview)
    },

    /** Automatic or Manual. */
    getSelectionMode: () => readSelectionMode(db),

    /** Switches between Automatic and Manual. Picks are kept either way. Input is untrusted. */
    async setSelectionMode(mode: SelectionMode): Promise<ActionResult> {
      if (!selectionModes.includes(mode)) return UNKNOWN_MODE
      await db.update(settings).set({ selectionMode: mode }).where(eq(settings.id, SETTINGS_ID))
      return { ok: true }
    },

    /** Adds eligible Feedback to the Owner's Manual picks. */
    async pickFeaturedReview(feedbackId: number): Promise<ActionResult> {
      const [target] = await db
        .select(featuredStatusColumns)
        .from(feedback)
        .leftJoin(featuredPick, isPickOf)
        .where(eq(feedback.id, feedbackId))
      if (!target) return FEEDBACK_NOT_FOUND
      if (!target.eligibleForFeaturedReviews) return NOT_ELIGIBLE
      if (target.picked) return { ok: true }
      // One statement, so two picks at once can't both slip under the limit, and a pick of the
      // same Feedback that landed in the meantime is not an error.
      const inserted = await db.run(sql`
        INSERT INTO ${featuredPick} (${sql.identifier(featuredPick.feedbackId.name)})
        SELECT ${feedbackId}
        WHERE (SELECT count(*) FROM ${featuredPick}) < ${FEATURED_REVIEWS_LIMIT}
        ON CONFLICT DO NOTHING`)
      if (inserted.meta.changes) return { ok: true }
      const [pickedMeanwhile] = await db
        .select({ id: featuredPick.id })
        .from(featuredPick)
        .where(eq(featuredPick.feedbackId, feedbackId))
      return pickedMeanwhile ? { ok: true } : TOO_MANY_PICKS
    },

    /** Removes Feedback from the Owner's Manual picks; unpicking something not picked is fine. */
    async unpickFeaturedReview(feedbackId: number): Promise<ActionResult> {
      await db.delete(featuredPick).where(eq(featuredPick.feedbackId, feedbackId))
      return { ok: true }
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
