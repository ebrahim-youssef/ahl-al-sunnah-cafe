import { env } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'
import type { Cafe, FeedbackSubmission } from '../src/server/cafe'
import { createTestCafe, hours, minutes, type TestClock } from './support/test-cafe'

const suggestion: FeedbackSubmission = { type: 'suggestion', message: 'أقترح إضافة قهوة تركي بالهيل' }
const RATE_LIMITED = 'لقد أرسلت عدة رسائل خلال وقت قصير. يرجى المحاولة مرة أخرى بعد قليل.'

describe('Feedback rate limit', () => {
  it('refuses the 4th submission from the same Visitor IP within 10 minutes', async () => {
    const { cafe, clock } = createTestCafe()
    for (let i = 0; i < 3; i++) {
      expect((await cafe.submitFeedback(suggestion, { visitorIp: '203.0.113.7' })).ok).toBe(true)
      clock.advance(minutes(3))
    }

    const fourth = await cafe.submitFeedback(suggestion, { visitorIp: '203.0.113.7' })

    expect(fourth).toEqual({ ok: false, message: RATE_LIMITED })
  })

  it('accepts submissions again once the rolling 10-minute window has passed', async () => {
    const { cafe, clock } = createTestCafe()
    await submitThree(cafe, clock, '203.0.113.7') // at 0, 3 and 6 minutes
    clock.set('2026-01-01T10:09:59Z')
    expect((await cafe.submitFeedback(suggestion, { visitorIp: '203.0.113.7' })).ok).toBe(false)

    clock.set('2026-01-01T10:10:01Z') // the first submission is now more than 10 minutes old

    expect((await cafe.submitFeedback(suggestion, { visitorIp: '203.0.113.7' })).ok).toBe(true)
    expect((await cafe.submitFeedback(suggestion, { visitorIp: '203.0.113.7' })).ok).toBe(false)
  })

  it('counts each Visitor IP separately', async () => {
    const { cafe, clock } = createTestCafe()
    await submitThree(cafe, clock, '203.0.113.7')

    const fromAnotherIp = await cafe.submitFeedback(suggestion, { visitorIp: '2001:db8::1' })

    expect(fromAnotherIp.ok).toBe(true)
  })

  it('does not count submissions refused as invalid', async () => {
    const { cafe } = createTestCafe()
    for (let i = 0; i < 3; i++) {
      await cafe.submitFeedback({ type: 'suggestion', message: 'قصيرة' }, { visitorIp: '203.0.113.7' })
    }

    const valid = await cafe.submitFeedback(suggestion, { visitorIp: '203.0.113.7' })

    expect(valid.ok).toBe(true)
  })

  it('does not store a refused submission', async () => {
    const { cafe, clock } = createTestCafe()
    await submitThree(cafe, clock, '203.0.113.7')

    await cafe.submitFeedback({ ...suggestion, message: 'رسالة رابعة لن تُحفظ' }, { visitorIp: '203.0.113.7' })

    const { results } = await env.DB.prepare('SELECT message FROM feedback').all<{ message: string }>()
    expect(results.map((r) => r.message)).not.toContain('رسالة رابعة لن تُحفظ')
    expect(results).toHaveLength(3)
  })
})

describe('Visitor IP storage', () => {
  it('stores only a keyed hash of the Visitor IP, never the IP itself', async () => {
    const { cafe } = createTestCafe()

    await cafe.submitFeedback(suggestion, { visitorIp: '203.0.113.7' })

    const dump = JSON.stringify(await allRows())
    expect(dump).not.toContain('203.0.113.7')
    // HMAC-SHA-256('203.0.113.7') keyed with the test IP_HASH_SECRET, computed independently with openssl.
    expect(dump).toContain('ed38a1f848983ee09653c5367746a7ea6f9424306581b890183a92e6bc7b13c7')
  })

  it('purges rate-limit records older than 24 hours', async () => {
    const { cafe, clock } = createTestCafe()
    await cafe.submitFeedback(suggestion, { visitorIp: '203.0.113.7' })
    clock.advance(hours(23))
    await cafe.submitFeedback(suggestion, { visitorIp: '198.51.100.4' })

    clock.advance(hours(1) + minutes(1)) // the first record is now over 24 hours old, the second is not
    await cafe.submitFeedback(suggestion, { visitorIp: '192.0.2.99' })

    const { results } = await env.DB.prepare('SELECT created_at FROM feedback_rate_limit ORDER BY created_at').all<{
      created_at: number
    }>()
    expect(results.map((r) => new Date(r.created_at).toISOString())).toEqual([
      '2026-01-02T09:00:00.000Z',
      '2026-01-02T10:01:00.000Z',
    ])
  })
})

async function submitThree(cafe: Cafe, clock: TestClock, visitorIp: string) {
  for (let i = 0; i < 3; i++) {
    expect((await cafe.submitFeedback(suggestion, { visitorIp })).ok).toBe(true)
    clock.advance(minutes(3))
  }
}

/** Every row of every table, to check what was persisted. */
async function allRows() {
  const { results: tables } = await env.DB.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name NOT LIKE 'd1_%'",
  ).all<{ name: string }>()
  const rows: Record<string, unknown[]> = {}
  for (const { name } of tables) rows[name] = (await env.DB.prepare(`SELECT * FROM "${name}"`).all()).results
  return rows
}
