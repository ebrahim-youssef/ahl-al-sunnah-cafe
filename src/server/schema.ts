import { sql } from 'drizzle-orm'
import { check, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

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
