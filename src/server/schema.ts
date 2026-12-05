import { sql } from 'drizzle-orm'
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Drizzle schema for the café's D1 database. After changing it, run `npm run db:generate`
// and commit the new migration in migrations/.

export const category = sqliteTable('category', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  sortOrder: integer('sort_order').notNull(),
})

export const menuItem = sqliteTable('menu_item', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  // `restrict`: a Category that still has Menu Items cannot be deleted.
  categoryId: integer('category_id')
    .notNull()
    .references(() => category.id, { onDelete: 'restrict' }),
  name: text('name').notNull(),
  /** Whole Egyptian pounds; 0 means «السعر عند الطلب». */
  price: integer('price').notNull(),
  imageUrl: text('image_url').notNull(),
  description: text('description').notNull().default(''),
  available: integer('available', { mode: 'boolean' }).notNull().default(true),
  sortOrder: integer('sort_order').notNull(),
})

export const selectionModes = ['automatic', 'manual'] as const

/** Id of the single settings row, which migration 0001 seeds so it always exists. */
export const SETTINGS_ID = 1

/** Singleton row (id = SETTINGS_ID) holding the Selection Mode and the Café Details. */
export const settings = sqliteTable(
  'settings',
  {
    id: integer('id').primaryKey(),
    selectionMode: text('selection_mode', { enum: selectionModes }).notNull().default('automatic'),
    name: text('name').notNull(),
    tagline: text('tagline').notNull().default(''),
    heroTitle: text('hero_title').notNull().default(''),
    heroSubtitle: text('hero_subtitle').notNull().default(''),
    address: text('address').notNull().default(''),
    phone: text('phone').notNull().default(''),
    whatsapp: text('whatsapp').notNull().default(''),
    facebook: text('facebook').notNull().default(''),
    instagram: text('instagram').notNull().default(''),
    workingHours: text('working_hours').notNull().default(''),
  },
  (t) => [check('settings_singleton', sql`${t.id} = 1`)],
)

/** Stored Feedback Type values: Suggestion, Complaint, General Feedback («رأي عام»). */
export const feedbackTypes = ['suggestion', 'complaint', 'general'] as const

/** Feedback a Visitor sent. Deletion is a hard delete. */
export const feedback = sqliteTable(
  'feedback',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    type: text('type', { enum: feedbackTypes }).notNull(),
    /** 1 to 5 stars; required for General Feedback, optional otherwise. */
    rating: integer('rating'),
    message: text('message').notNull(),
    /** '' when the Visitor gave none. */
    name: text('name').notNull().default(''),
    /** '' when the Visitor gave none. Never shown publicly. */
    phone: text('phone').notNull().default(''),
    /** Only General Feedback can carry Publishing Consent. */
    publishingConsent: integer('publishing_consent', { mode: 'boolean' }).notNull().default(false),
    /** Set by the Owner: Hidden Feedback can never become a Featured Review. */
    hidden: integer('hidden', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [
    check('feedback_type', sql`${t.type} IN ('suggestion', 'complaint', 'general')`),
    check('feedback_rating', sql`${t.rating} IS NULL OR ${t.rating} BETWEEN 1 AND 5`),
    check('feedback_general_has_rating', sql`${t.type} <> 'general' OR ${t.rating} IS NOT NULL`),
    check('feedback_consent_general_only', sql`${t.type} = 'general' OR ${t.publishingConsent} = 0`),
    index('feedback_created_at').on(t.createdAt),
  ],
)

/**
 * The Owner's Manual picks for Featured Reviews, at most five (enforced in cafe/featured-reviews.ts).
 * `id` gives the pick order. Kept across Selection Mode switches; a pick goes away when its
 * Feedback is Hidden (cafe/feedback-moderation.ts) or deleted (cascade).
 */
export const featuredPick = sqliteTable('featured_pick', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  feedbackId: integer('feedback_id')
    .notNull()
    .unique()
    .references(() => feedback.id, { onDelete: 'cascade' }),
})

/**
 * One row per stored Feedback, used to rate-limit Visitors (see cafe/feedback-rate-limit.ts).
 * Holds only a keyed HMAC hash of the Visitor's IP, never the IP itself; rows older than
 * 24 hours are purged.
 */
export const feedbackRateLimit = sqliteTable(
  'feedback_rate_limit',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    /** Hex HMAC-SHA-256 of the Visitor IP, keyed with the IP_HASH_SECRET secret. */
    ipHash: text('ip_hash').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [
    index('feedback_rate_limit_ip_hash_created_at').on(t.ipHash, t.createdAt),
    index('feedback_rate_limit_created_at').on(t.createdAt),
  ],
)

/** Id of the only Owner row: the CHECK makes a second Owner impossible. */
export const OWNER_ID = 1

/** The single Owner. Deleting this row re-opens Owner Setup (ADR 0003). */
export const owner = sqliteTable(
  'owner',
  {
    id: integer('id').primaryKey(),
    email: text('email').notNull(),
    /** PBKDF2-SHA256 of the password with `salt`, hex. */
    passwordHash: text('password_hash').notNull(),
    salt: text('salt').notNull(),
    passwordChangedAt: integer('password_changed_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [check('owner_singleton', sql`${t.id} = 1`)],
)

/** A signed-in device of the Owner. Only the SHA-256 of the session token is stored. */
export const ownerSession = sqliteTable('owner_session', {
  tokenHash: text('token_hash').primaryKey(),
  ownerId: integer('owner_id')
    .notNull()
    .references(() => owner.id, { onDelete: 'cascade' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
})
