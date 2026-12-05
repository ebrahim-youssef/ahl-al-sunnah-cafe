import { env } from 'cloudflare:workers'
import { createCafe } from '../../src/server/cafe'

/** A clock the test controls: time stands still until the test moves it. */
export interface TestClock {
  (): Date
  set(at: Date | string): void
  advance(ms: number): void
}

export function createTestClock(start: Date | string = '2026-01-01T10:00:00Z'): TestClock {
  let now = new Date(start).getTime()
  const clock = (() => new Date(now)) as TestClock
  clock.set = (at) => {
    now = new Date(at).getTime()
  }
  clock.advance = (ms) => {
    now += ms
  }
  return clock
}

export const minutes = (n: number) => n * 60_000
export const hours = (n: number) => n * 3_600_000
export const days = (n: number) => n * 86_400_000

/**
 * The Café module wired to the test's fresh D1 database (migrated and seeded before each test),
 * the test secrets from vitest.config.ts, and a controllable clock.
 */
export function createTestCafe(options: { now?: Date | string } = {}) {
  const clock = createTestClock(options.now)
  const cafe = createCafe({
    db: env.DB,
    clock,
    secrets: { ipHashSecret: env.IP_HASH_SECRET, setupCode: env.SETUP_CODE },
  })
  return { cafe, clock }
}
