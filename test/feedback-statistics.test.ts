import { env } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'
import type { Cafe, FeedbackSubmission } from '../src/server/cafe'
import { createTestCafe } from './support/test-cafe'

/** Sends Feedback and returns its id. */
async function send(cafe: Cafe, submission: Partial<FeedbackSubmission> & Pick<FeedbackSubmission, 'type'>) {
  const result = await cafe.submitFeedback({ message: 'رسالة تجريبية كافية الطول', ...submission })
  if (!result.ok) throw new Error(`Feedback refused: ${result.message}`)
  return result.feedback.id
}

// Replace with the Owner's delete / Hide operations once Feedback moderation lands.
async function deleteFeedback(id: number) {
  await env.DB.prepare('DELETE FROM feedback WHERE id = ?').bind(id).run()
}
async function hide(id: number) {
  await env.DB.prepare('UPDATE feedback SET hidden = 1 WHERE id = ?').bind(id).run()
}

describe('Feedback statistics', () => {
  it('are all zero, with no average Rating, when no Feedback has been sent', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.getFeedbackStatistics()).toEqual({
      total: 0,
      averageRating: null,
      ratedCount: 0,
      perStar: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      perType: { suggestion: 0, complaint: 0, general: 0 },
    })
  })

  it('count every Feedback, in total and per Feedback Type', async () => {
    const { cafe } = createTestCafe()
    await send(cafe, { type: 'suggestion' })
    await send(cafe, { type: 'complaint', rating: 1 })
    await send(cafe, { type: 'complaint' })
    await send(cafe, { type: 'general', rating: 5 })
    await send(cafe, { type: 'general', rating: 4 })
    await send(cafe, { type: 'general', rating: 4 })

    const statistics = await cafe.getFeedbackStatistics()

    expect(statistics.total).toBe(6)
    expect(statistics.perType).toEqual({ suggestion: 1, complaint: 2, general: 3 })
  })

  it('count how many Feedback got each number of stars', async () => {
    const { cafe } = createTestCafe()
    await send(cafe, { type: 'general', rating: 5 })
    await send(cafe, { type: 'general', rating: 5 })
    await send(cafe, { type: 'general', rating: 3 })
    await send(cafe, { type: 'complaint', rating: 1 })
    await send(cafe, { type: 'suggestion', rating: 4 })

    const statistics = await cafe.getFeedbackStatistics()

    expect(statistics.perStar).toEqual({ 1: 1, 2: 0, 3: 1, 4: 1, 5: 2 })
    expect(statistics.ratedCount).toBe(5)
  })

  it('average the Rating over Feedback that has one', async () => {
    const { cafe } = createTestCafe()
    await send(cafe, { type: 'general', rating: 5 })
    await send(cafe, { type: 'general', rating: 4 })
    await send(cafe, { type: 'complaint', rating: 2 })
    await send(cafe, { type: 'general', rating: 4 })

    // (5 + 4 + 2 + 4) / 4
    expect((await cafe.getFeedbackStatistics()).averageRating).toBe(3.75)
  })

  it('leave unrated Feedback out of the average Rating and the star counts, but not the totals', async () => {
    const { cafe } = createTestCafe()
    await send(cafe, { type: 'general', rating: 2 })
    await send(cafe, { type: 'complaint', rating: null })
    await send(cafe, { type: 'suggestion' })

    expect(await cafe.getFeedbackStatistics()).toEqual({
      total: 3,
      averageRating: 2,
      ratedCount: 1,
      perStar: { 1: 0, 2: 1, 3: 0, 4: 0, 5: 0 },
      perType: { suggestion: 1, complaint: 1, general: 1 },
    })
  })

  it('have no average Rating when no Feedback has a Rating', async () => {
    const { cafe } = createTestCafe()
    await send(cafe, { type: 'suggestion' })
    await send(cafe, { type: 'complaint' })

    const statistics = await cafe.getFeedbackStatistics()

    expect(statistics.total).toBe(2)
    expect(statistics.averageRating).toBeNull()
    expect(statistics.ratedCount).toBe(0)
  })

  it('do not count deleted Feedback', async () => {
    const { cafe } = createTestCafe()
    await send(cafe, { type: 'general', rating: 5 })
    const spam = await send(cafe, { type: 'complaint', rating: 1 })
    await deleteFeedback(spam)

    expect(await cafe.getFeedbackStatistics()).toEqual({
      total: 1,
      averageRating: 5,
      ratedCount: 1,
      perStar: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
      perType: { suggestion: 0, complaint: 0, general: 1 },
    })
  })

  it('still count Hidden Feedback', async () => {
    const { cafe } = createTestCafe()
    await send(cafe, { type: 'general', rating: 3 })
    await hide(await send(cafe, { type: 'general', rating: 1, publishingConsent: true }))

    const statistics = await cafe.getFeedbackStatistics()

    expect(statistics.total).toBe(2)
    expect(statistics.averageRating).toBe(2)
  })
})
