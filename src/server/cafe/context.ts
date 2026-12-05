import { drizzle, type DrizzleD1Database } from 'drizzle-orm/d1'
import * as schema from '../schema'

export type Clock = () => Date

export interface CafeSecrets {
  /** HMAC key for hashing Visitor IPs before they are stored (rate limit). */
  ipHashSecret: string
  /** Required to perform Owner Setup. */
  setupCode: string
}

/** What the Café module is constructed with. Adapters pass real values; tests pass a test clock. */
export interface CafeDeps {
  db: D1Database
  clock: Clock
  secrets: CafeSecrets
}

export type Db = DrizzleD1Database<typeof schema>

/** Shared by every area of the Café module (see ./index.ts). */
export interface CafeContext {
  db: Db
  clock: Clock
  secrets: CafeSecrets
}

export function createCafeContext({ db, clock, secrets }: CafeDeps): CafeContext {
  return { db: drizzle(db, { schema }), clock, secrets }
}
