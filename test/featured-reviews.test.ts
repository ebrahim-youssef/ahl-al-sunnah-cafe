import { env } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'
import type { Cafe, FeedbackSubmission } from '../src/server/cafe'
import { createTestCafe, days } from './support/test-cafe'

/** Sends General Feedback with Publishing Consent and returns its id. */
async function sendGeneral(cafe: Cafe, overrides: Partial<FeedbackSubmission> = {}): Promise<number> {
  const result = await cafe.submitFeedback({
    type: 'general',
    rating: 5,
    message: 'المكان جميل والقهوة ممتازة',
    publishingConsent: true,
    ...overrides,
  })
  if (!result.ok) throw new Error(`Feedback refused: ${result.message}`)
  return result.feedback.id
}

// Replace with the Owner's Hide operation once Feedback moderation lands.
async function hide(id: number) {
  await env.DB.prepare('UPDATE feedback SET hidden = 1 WHERE id = ?').bind(id).run()
}

const idsOf = (reviews: { id: number }[]) => reviews.map((review) => review.id)

describe('Featured Reviews', () => {
  it('are empty when no Feedback has been sent', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.getFeaturedReviews()).toEqual([])
  })

  it('show General Feedback with Publishing Consent as first name, Rating, message, and month and year', async () => {
    const { cafe } = createTestCafe({ now: '2026-03-04T12:30:00Z' })
    await sendGeneral(cafe, { rating: 4, message: 'المكان جميل والقهوة ممتازة', name: 'أحمد علي', phone: '01012345678' })

    expect(await cafe.getFeaturedReviews()).toEqual([
      { id: expect.any(Number), firstName: 'أحمد', rating: 4, message: 'المكان جميل والقهوة ممتازة', monthYear: 'مارس 2026' },
    ])
  })

  it('never reveal the phone number or the rest of the name', async () => {
    const { cafe } = createTestCafe()
    await sendGeneral(cafe, { name: '  محمد   عبد الله  ', phone: '01012345678' })

    const [review] = await cafe.getFeaturedReviews()

    expect(review.firstName).toBe('محمد')
    expect(JSON.stringify(review)).not.toContain('01012345678')
    expect(JSON.stringify(review)).not.toContain('عبد الله')
  })

  it('call a Visitor who gave no name «زائر»', async () => {
    const { cafe } = createTestCafe()
    await sendGeneral(cafe, { name: '' })

    const [review] = await cafe.getFeaturedReviews()

    expect(review.firstName).toBe('زائر')
  })

  it('use the month in Cairo time', async () => {
    const { cafe } = createTestCafe({ now: '2026-12-31T23:30:00Z' })
    await sendGeneral(cafe)

    const [review] = await cafe.getFeaturedReviews()

    expect(review.monthYear).toBe('يناير 2027')
  })
})

describe('Featured Review eligibility', () => {
  it('excludes General Feedback without Publishing Consent', async () => {
    const { cafe } = createTestCafe()
    await sendGeneral(cafe, { publishingConsent: false })

    expect(await cafe.getFeaturedReviews()).toEqual([])
  })

  it('excludes Suggestions and Complaints, even with a Rating and Publishing Consent asked for', async () => {
    const { cafe } = createTestCafe()
    await cafe.submitFeedback({ type: 'suggestion', rating: 5, message: 'أقترح إضافة قهوة تركي', publishingConsent: true })
    await cafe.submitFeedback({ type: 'complaint', rating: 5, message: 'القهوة كانت باردة اليوم', publishingConsent: true })

    expect(await cafe.getFeaturedReviews()).toEqual([])
  })

  it('excludes Hidden General Feedback', async () => {
    const { cafe } = createTestCafe()
    const hidden = await sendGeneral(cafe, { rating: 5 })
    const shown = await sendGeneral(cafe, { rating: 3 })
    await hide(hidden)

    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([shown])
  })
})

describe('Automatic Selection Mode', () => {
  it('ranks by highest Rating, then newest', async () => {
    const { cafe, clock } = createTestCafe()
    const oldFour = await sendGeneral(cafe, { rating: 4 })
    clock.advance(days(1))
    const oldFive = await sendGeneral(cafe, { rating: 5 })
    clock.advance(days(1))
    const newFour = await sendGeneral(cafe, { rating: 4 })
    clock.advance(days(1))
    const three = await sendGeneral(cafe, { rating: 3 })
    clock.advance(days(1))
    const newFive = await sendGeneral(cafe, { rating: 5 })

    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([newFive, oldFive, newFour, oldFour, three])
  })

  it('shows at most five', async () => {
    const { cafe, clock } = createTestCafe()
    const ids: number[] = []
    for (let i = 0; i < 7; i++) {
      ids.push(await sendGeneral(cafe))
      clock.advance(days(1))
    }

    expect(idsOf(await cafe.getFeaturedReviews())).toEqual(ids.slice(2).reverse())
  })

  it('fills the place of Hidden Feedback with the next best', async () => {
    const { cafe, clock } = createTestCafe()
    const ids: number[] = []
    for (let i = 0; i < 6; i++) {
      ids.push(await sendGeneral(cafe))
      clock.advance(days(1))
    }
    await hide(ids[5])

    expect(idsOf(await cafe.getFeaturedReviews())).toEqual(ids.slice(0, 5).reverse())
  })
})

describe('Featured Review message', () => {
  it('is shown whole up to 200 characters', async () => {
    const { cafe } = createTestCafe()
    const message = 'ق'.repeat(200)
    await sendGeneral(cafe, { message })

    const [review] = await cafe.getFeaturedReviews()

    expect(review.message).toBe(message)
  })

  it('is trimmed at a word boundary to about 200 characters when longer', async () => {
    const { cafe } = createTestCafe()
    // 40 words of 6 letters joined by spaces: 279 characters.
    await sendGeneral(cafe, { message: Array(40).fill('قهوتكم').join(' ') })

    const [review] = await cafe.getFeaturedReviews()

    // 28 whole words (195 characters) fit within 200.
    expect(review.message).toBe(`${Array(28).fill('قهوتكم').join(' ')}…`)
  })

  it('is cut mid-word when a single word runs past 200 characters', async () => {
    const { cafe } = createTestCafe()
    await sendGeneral(cafe, { message: 'ق'.repeat(300) })

    const [review] = await cafe.getFeaturedReviews()

    expect(review.message).toBe(`${'ق'.repeat(200)}…`)
  })
})
