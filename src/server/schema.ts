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
