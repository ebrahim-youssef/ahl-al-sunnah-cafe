import { env } from 'cloudflare:workers'
import { createCafe } from './cafe'

/**
 * The Café module wired to the real Worker bindings. Call it inside server-function handlers
 * (never in loaders or components); it is cheap, so make one per request.
 */
export function getCafe() {
  return createCafe({
    db: env.DB,
    clock: () => new Date(),
    secrets: { ipHashSecret: env.IP_HASH_SECRET, setupCode: env.SETUP_CODE },
  })
}
