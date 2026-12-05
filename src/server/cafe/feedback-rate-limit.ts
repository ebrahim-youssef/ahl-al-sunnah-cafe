import { and, count, eq, gt, lt } from 'drizzle-orm'
import { feedbackRateLimit } from '../schema'
import type { CafeContext } from './context'

/** At most this many Feedback per Visitor IP within any rolling window. */
export const FEEDBACK_LIMIT = 3
export const FEEDBACK_LIMIT_WINDOW_MS = 10 * 60_000
/** Rate-limit records (IP hashes) are kept no longer than this. */
export const IP_HASH_RETENTION_MS = 24 * 60 * 60_000

export const RATE_LIMITED_MESSAGE = 'لقد أرسلت عدة رسائل خلال وقت قصير. يرجى المحاولة مرة أخرى بعد قليل.'

/**
 * Rate-limits Feedback per Visitor IP. The IP is only ever stored as an HMAC hash keyed with
 * `secrets.ipHashSecret`. Used by `submitFeedback` (./feedback.ts); not an operation itself.
 */
export function feedbackRateLimiter({ db, clock, secrets }: CafeContext) {
  return {
    /**
     * Purges expired records, then says whether this Visitor IP may send another Feedback now.
     * Returns the IP hash to pass to `recordStatement` once the Feedback is stored.
     */
    async check(visitorIp: string): Promise<{ allowed: boolean; ipHash: string }> {
      const now = clock().getTime()
      await db.delete(feedbackRateLimit).where(lt(feedbackRateLimit.createdAt, new Date(now - IP_HASH_RETENTION_MS)))

      const ipHash = await hashIp(visitorIp, secrets.ipHashSecret)
      const [{ recent }] = await db
        .select({ recent: count() })
        .from(feedbackRateLimit)
        .where(
          and(
            eq(feedbackRateLimit.ipHash, ipHash),
            gt(feedbackRateLimit.createdAt, new Date(now - FEEDBACK_LIMIT_WINDOW_MS)),
          ),
        )
      return { allowed: recent < FEEDBACK_LIMIT, ipHash }
    },

    /** The insert that counts one stored Feedback against the IP; run it in the same batch. */
    recordStatement(ipHash: string) {
      return db.insert(feedbackRateLimit).values({ ipHash, createdAt: clock() })
    },
  }
}

async function hashIp(ip: string, secret: string): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ])
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(ip))
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
