import { describe, expect, it } from 'vitest'
import type { Cafe, FeedbackSubmission } from '../src/server/cafe'
import { createTestCafe, minutes } from './support/test-cafe'

/** Sends Feedback (a Suggestion unless overridden) and returns its id. */
async function send(cafe: Cafe, overrides: Partial<FeedbackSubmission> = {}): Promise<number> {
  const result = await cafe.submitFeedback({ type: 'suggestion', message: 'أقترح إضافة قهوة تركي بالهيل', ...overrides })
  if (!result.ok) throw new Error(`Feedback refused: ${result.message}`)
  return result.feedback.id
}

const idsOf = (list: { entries: { id: number }[] }) => list.entries.map((entry) => entry.id)

describe('listing Feedback', () => {
  it('is empty when no Feedback has been sent', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.listFeedback()).toEqual({ entries: [], page: 1, pageCount: 1, total: 0 })
  })

  it('shows every detail of each Feedback, newest first', async () => {
    const { cafe, clock } = createTestCafe({ now: '2026-03-04T12:30:00Z' })
    const older = await send(cafe, {
      type: 'general',
      rating: 4,
      message: 'المكان جميل والقهوة ممتازة',
      name: 'أحمد علي',
      phone: '01012345678',
      publishingConsent: true,
    })
    clock.advance(minutes(5))
    const newer = await send(cafe, { type: 'complaint', message: 'القهوة وصلت باردة اليوم' })

    expect(await cafe.listFeedback()).toEqual({
      entries: [
        {
          id: newer,
          type: 'complaint',
          rating: null,
          message: 'القهوة وصلت باردة اليوم',
          name: '',
          phone: '',
          publishingConsent: false,
          hidden: false,
          createdAt: new Date('2026-03-04T12:35:00Z'),
          eligibleForFeaturedReviews: false,
          picked: false,
          shownOnSite: false,
        },
        {
          id: older,
          type: 'general',
          rating: 4,
          message: 'المكان جميل والقهوة ممتازة',
          name: 'أحمد علي',
          phone: '01012345678',
          publishingConsent: true,
          hidden: false,
          createdAt: new Date('2026-03-04T12:30:00Z'),
          eligibleForFeaturedReviews: true,
          picked: false,
          shownOnSite: true,
        },
      ],
      page: 1,
      pageCount: 1,
      total: 2,
    })
  })
})

describe('Feedback list pages', () => {
  /** Sends `n` Feedback one minute apart and returns their ids, newest first. */
  async function sendMany(cafe: Cafe, clock: { advance(ms: number): void }, n: number) {
    const ids: number[] = []
    for (let i = 0; i < n; i++) {
      ids.unshift(await send(cafe))
      clock.advance(minutes(1))
    }
    return ids
  }

  it('lists 20 Feedback per page, newest first', async () => {
    const { cafe, clock } = createTestCafe()
    const ids = await sendMany(cafe, clock, 45)

    const first = await cafe.listFeedback()
    const second = await cafe.listFeedback({ page: 2 })
    const third = await cafe.listFeedback({ page: 3 })

    expect(idsOf(first)).toEqual(ids.slice(0, 20))
    expect(idsOf(second)).toEqual(ids.slice(20, 40))
    expect(idsOf(third)).toEqual(ids.slice(40))
    expect([first, second, third].map(({ page, pageCount, total }) => ({ page, pageCount, total }))).toEqual([
      { page: 1, pageCount: 3, total: 45 },
      { page: 2, pageCount: 3, total: 45 },
      { page: 3, pageCount: 3, total: 45 },
    ])
  })

  it('shows the last page when asked for a page past the end', async () => {
    const { cafe, clock } = createTestCafe()
    const ids = await sendMany(cafe, clock, 25)

    const list = await cafe.listFeedback({ page: 7 })

    expect(list.page).toBe(2)
    expect(idsOf(list)).toEqual(ids.slice(20))
  })

  it.each([0, -1, 1.5, 'abc', null])('shows the first page for a page number that makes no sense (%j)', async (page) => {
    const { cafe, clock } = createTestCafe()
    const ids = await sendMany(cafe, clock, 21)

    // The page number arrives untrusted from the browser.
    const list = await cafe.listFeedback({ page } as never)

    expect(list.page).toBe(1)
    expect(idsOf(list)).toEqual(ids.slice(0, 20))
  })
})

describe('filtering the Feedback list', () => {
  it('by Feedback Type', async () => {
    const { cafe } = createTestCafe()
    const complaint = await send(cafe, { type: 'complaint' })
    await send(cafe, { type: 'suggestion' })
    await send(cafe, { type: 'general', rating: 5 })

    const list = await cafe.listFeedback({ type: 'complaint' })

    expect(idsOf(list)).toEqual([complaint])
    expect(list.total).toBe(1)
  })

  it('by Rating', async () => {
    const { cafe, clock } = createTestCafe()
    const oneStarComplaint = await send(cafe, { type: 'complaint', rating: 1 })
    clock.advance(minutes(1))
    await send(cafe, { type: 'complaint', rating: 2 })
    await send(cafe, { type: 'complaint' })
    await send(cafe, { type: 'general', rating: 5 })
    clock.advance(minutes(1))
    const oneStarGeneral = await send(cafe, { type: 'general', rating: 1 })

    const list = await cafe.listFeedback({ rating: 1 })

    expect(idsOf(list)).toEqual([oneStarGeneral, oneStarComplaint])
  })

  it('by Feedback Type and Rating together, e.g. 1-star Complaints', async () => {
    const { cafe } = createTestCafe()
    const oneStarComplaint = await send(cafe, { type: 'complaint', rating: 1 })
    await send(cafe, { type: 'complaint', rating: 3 })
    await send(cafe, { type: 'general', rating: 1 })
    await send(cafe, { type: 'suggestion', rating: 1 })

    const list = await cafe.listFeedback({ type: 'complaint', rating: 1 })

    expect(idsOf(list)).toEqual([oneStarComplaint])
    expect(list.total).toBe(1)
  })

  it('pages through the filtered Feedback only', async () => {
    const { cafe, clock } = createTestCafe()
    const complaints: number[] = []
    for (let i = 0; i < 22; i++) {
      complaints.unshift(await send(cafe, { type: 'complaint' }))
      await send(cafe, { type: 'suggestion' })
      clock.advance(minutes(1))
    }

    const list = await cafe.listFeedback({ type: 'complaint', page: 2 })

    expect(idsOf(list)).toEqual(complaints.slice(20))
    expect({ page: list.page, pageCount: list.pageCount, total: list.total }).toEqual({ page: 2, pageCount: 2, total: 22 })
  })

  it.each([
    { type: 'review', rating: undefined },
    { type: undefined, rating: 0 },
    { type: undefined, rating: 6 },
    { type: '', rating: 'abc' },
  ])('ignores a filter that makes no sense (%j)', async (filters) => {
    const { cafe } = createTestCafe()
    await send(cafe, { type: 'complaint', rating: 1 })
    await send(cafe, { type: 'general', rating: 5 })

    // Filters arrive untrusted from the browser.
    const list = await cafe.listFeedback(filters as never)

    expect(list.total).toBe(2)
  })
})

const NOT_FOUND = { ok: false, message: 'لم يتم العثور على هذه الرسالة. ربما حُذفت.' }

describe('Hiding Feedback', () => {
  it('marks the Feedback as Hidden in the list', async () => {
    const { cafe } = createTestCafe()
    const id = await send(cafe, { type: 'general', rating: 5, publishingConsent: true })

    expect(await cafe.hideFeedback(id)).toEqual({ ok: true })

    const [entry] = (await cafe.listFeedback()).entries
    expect(entry).toMatchObject({ id, hidden: true, eligibleForFeaturedReviews: false })
  })

  it('keeps Hidden General Feedback off the Featured Reviews', async () => {
    const { cafe } = createTestCafe()
    const id = await send(cafe, { type: 'general', rating: 5, publishingConsent: true })

    await cafe.hideFeedback(id)

    expect(await cafe.getFeaturedReviews()).toEqual([])
  })

  it('can be undone, making the Feedback eligible again', async () => {
    const { cafe } = createTestCafe()
    const id = await send(cafe, { type: 'general', rating: 5, publishingConsent: true })
    await cafe.hideFeedback(id)

    expect(await cafe.unhideFeedback(id)).toEqual({ ok: true })

    const [entry] = (await cafe.listFeedback()).entries
    expect(entry).toMatchObject({ id, hidden: false, eligibleForFeaturedReviews: true })
    expect((await cafe.getFeaturedReviews()).map((review) => review.id)).toEqual([id])
  })

  it('is refused for Feedback that does not exist', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.hideFeedback(999)).toEqual(NOT_FOUND)
    expect(await cafe.unhideFeedback(999)).toEqual(NOT_FOUND)
  })
})

describe('deleting Feedback', () => {
  it('removes it from the list for good', async () => {
    const { cafe } = createTestCafe()
    const kept = await send(cafe)
    const spam = await send(cafe, { message: 'رسالة مزعجة لا علاقة لها بالكافيه' })

    expect(await cafe.deleteFeedback(spam)).toEqual({ ok: true })

    const list = await cafe.listFeedback()
    expect(idsOf(list)).toEqual([kept])
    expect(list.total).toBe(1)
  })

  it('removes it from the Featured Reviews', async () => {
    const { cafe } = createTestCafe()
    const id = await send(cafe, { type: 'general', rating: 5, publishingConsent: true })

    await cafe.deleteFeedback(id)

    expect(await cafe.getFeaturedReviews()).toEqual([])
  })

  it('is refused for Feedback that does not exist, e.g. already deleted', async () => {
    const { cafe } = createTestCafe()
    const id = await send(cafe)
    await cafe.deleteFeedback(id)

    expect(await cafe.deleteFeedback(id)).toEqual(NOT_FOUND)
  })
})
