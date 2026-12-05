import { describe, expect, it } from 'vitest'
import type { Cafe, FeedbackSubmission } from '../src/server/cafe'
import { createTestCafe } from './support/test-cafe'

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

const idsOf = (reviews: { id: number }[]) => reviews.map((review) => review.id)

describe('Selection Mode', () => {
  it('starts as Automatic', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.getSelectionMode()).toBe('automatic')
  })

  it('can be switched to Manual and back', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.setSelectionMode('manual')).toEqual({ ok: true })
    expect(await cafe.getSelectionMode()).toBe('manual')
    expect(await cafe.setSelectionMode('automatic')).toEqual({ ok: true })
    expect(await cafe.getSelectionMode()).toBe('automatic')
  })

  it('refuses an unknown mode with an Arabic message and keeps the current one', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.setSelectionMode('random' as never)

    expect(result).toEqual({ ok: false, message: expect.stringMatching(/[؀-ۿ]/) })
    expect(await cafe.getSelectionMode()).toBe('automatic')
  })
})

describe('Manual Selection Mode', () => {
  it('shows only the picks, in the order they were picked, with no automatic top-up', async () => {
    const { cafe } = createTestCafe()
    const three = await sendGeneral(cafe, { rating: 3 })
    await sendGeneral(cafe, { rating: 5 })
    const four = await sendGeneral(cafe, { rating: 4 })
    await cafe.setSelectionMode('manual')

    expect(await cafe.pickFeaturedReview(three)).toEqual({ ok: true })
    expect(await cafe.pickFeaturedReview(four)).toEqual({ ok: true })

    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([three, four])
  })

  it('shows nothing when nothing is picked', async () => {
    const { cafe } = createTestCafe()
    await sendGeneral(cafe)
    await cafe.setSelectionMode('manual')

    expect(await cafe.getFeaturedReviews()).toEqual([])
  })

  it('refuses a sixth pick with an Arabic message', async () => {
    const { cafe } = createTestCafe()
    const ids: number[] = []
    for (let i = 0; i < 6; i++) ids.push(await sendGeneral(cafe))
    await cafe.setSelectionMode('manual')
    for (const id of ids.slice(0, 5)) expect(await cafe.pickFeaturedReview(id)).toEqual({ ok: true })

    const sixth = await cafe.pickFeaturedReview(ids[5])

    expect(sixth).toEqual({ ok: false, message: 'يمكنك اختيار خمسة آراء مميزة كحد أقصى. ألغِ تمييز رأي آخر أولًا.' })
    expect(idsOf(await cafe.getFeaturedReviews())).toEqual(ids.slice(0, 5))
  })

  it('refuses to pick Feedback that is not eligible', async () => {
    const { cafe } = createTestCafe()
    const withoutConsent = await sendGeneral(cafe, { publishingConsent: false })
    const hidden = await sendGeneral(cafe)
    await cafe.hideFeedback(hidden)
    const suggestion = await cafe.submitFeedback({ type: 'suggestion', message: 'أقترح إضافة قهوة تركي' })
    if (!suggestion.ok) throw new Error(suggestion.message)
    await cafe.setSelectionMode('manual')

    for (const id of [withoutConsent, hidden, suggestion.feedback.id]) {
      expect(await cafe.pickFeaturedReview(id)).toEqual({
        ok: false,
        message: 'لا يمكن تمييز هذه الرسالة: يجب أن تكون رأيًا عامًا وافق صاحبه على نشره، وغير مخفية.',
      })
    }
    expect(await cafe.getFeaturedReviews()).toEqual([])
  })

  it('refuses to pick Feedback that does not exist', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.pickFeaturedReview(999)).toEqual({ ok: false, message: 'لم يتم العثور على هذه الرسالة. ربما حُذفت.' })
  })

  it('accepts picking the same Feedback twice and keeps one pick', async () => {
    const { cafe } = createTestCafe()
    const id = await sendGeneral(cafe)
    await cafe.setSelectionMode('manual')

    expect(await cafe.pickFeaturedReview(id)).toEqual({ ok: true })
    expect(await cafe.pickFeaturedReview(id)).toEqual({ ok: true })

    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([id])
  })

  it('accepts the same Feedback being picked twice at once and keeps one pick', async () => {
    const { cafe } = createTestCafe()
    const id = await sendGeneral(cafe)
    await cafe.setSelectionMode('manual')

    const results = await Promise.all([cafe.pickFeaturedReview(id), cafe.pickFeaturedReview(id)])

    expect(results).toEqual([{ ok: true }, { ok: true }])
    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([id])
  })

  it('drops an unpicked Feedback and frees its place', async () => {
    const { cafe } = createTestCafe()
    const ids: number[] = []
    for (let i = 0; i < 6; i++) ids.push(await sendGeneral(cafe))
    await cafe.setSelectionMode('manual')
    for (const id of ids.slice(0, 5)) await cafe.pickFeaturedReview(id)

    expect(await cafe.unpickFeaturedReview(ids[1])).toEqual({ ok: true })
    expect(await cafe.pickFeaturedReview(ids[5])).toEqual({ ok: true })

    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([ids[0], ids[2], ids[3], ids[4], ids[5]])
  })

  it('leaves a Hidden pick off the site, and brings it back in its place when shown again', async () => {
    const { cafe } = createTestCafe()
    const first = await sendGeneral(cafe)
    const hidden = await sendGeneral(cafe)
    const last = await sendGeneral(cafe)
    await cafe.setSelectionMode('manual')
    for (const id of [first, hidden, last]) await cafe.pickFeaturedReview(id)

    await cafe.hideFeedback(hidden)
    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([first, last])

    await cafe.unhideFeedback(hidden)
    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([first, hidden, last])
  })

  it('keeps the place of a Hidden pick, so showing it again never makes more than five', async () => {
    const { cafe } = createTestCafe()
    const ids: number[] = []
    for (let i = 0; i < 6; i++) ids.push(await sendGeneral(cafe))
    await cafe.setSelectionMode('manual')
    for (const id of ids.slice(0, 5)) await cafe.pickFeaturedReview(id)
    await cafe.hideFeedback(ids[0])

    expect(await cafe.pickFeaturedReview(ids[5])).toEqual({
      ok: false,
      message: 'يمكنك اختيار خمسة آراء مميزة كحد أقصى. ألغِ تمييز رأي آخر أولًا.',
    })
    await cafe.unhideFeedback(ids[0])
    expect(idsOf(await cafe.getFeaturedReviews())).toEqual(ids.slice(0, 5))
  })

  it('frees the place of a Hidden pick once the Owner unpicks it', async () => {
    const { cafe } = createTestCafe()
    const ids: number[] = []
    for (let i = 0; i < 6; i++) ids.push(await sendGeneral(cafe))
    await cafe.setSelectionMode('manual')
    for (const id of ids.slice(0, 5)) await cafe.pickFeaturedReview(id)
    await cafe.hideFeedback(ids[0])

    expect(await cafe.unpickFeaturedReview(ids[0])).toEqual({ ok: true })
    expect(await cafe.pickFeaturedReview(ids[5])).toEqual({ ok: true })
  })

  it('drops a pick when its Feedback is deleted', async () => {
    const { cafe } = createTestCafe()
    const kept = await sendGeneral(cafe)
    const deleted = await sendGeneral(cafe)
    await cafe.setSelectionMode('manual')
    await cafe.pickFeaturedReview(kept)
    await cafe.pickFeaturedReview(deleted)

    await cafe.deleteFeedback(deleted)

    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([kept])
  })

  it('keeps the picks while Automatic is on and restores them when switched back', async () => {
    const { cafe } = createTestCafe()
    const three = await sendGeneral(cafe, { rating: 3 })
    const five = await sendGeneral(cafe, { rating: 5 })
    await cafe.setSelectionMode('manual')
    await cafe.pickFeaturedReview(three)

    await cafe.setSelectionMode('automatic')
    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([five, three])

    await cafe.setSelectionMode('manual')
    expect(idsOf(await cafe.getFeaturedReviews())).toEqual([three])
  })
})

describe('Feedback list', () => {
  const statusOf = (entries: { id: number; picked: boolean; shownOnSite: boolean }[]) =>
    entries.map(({ id, picked, shownOnSite }) => ({ id, picked, shownOnSite }))

  it('marks the Owner\'s picks, and which Feedback the site shows, in Manual mode', async () => {
    const { cafe } = createTestCafe()
    const picked = await sendGeneral(cafe)
    const hiddenPick = await sendGeneral(cafe)
    const notPicked = await sendGeneral(cafe)
    await cafe.setSelectionMode('manual')
    await cafe.pickFeaturedReview(picked)
    await cafe.pickFeaturedReview(hiddenPick)
    await cafe.hideFeedback(hiddenPick)

    const { entries } = await cafe.listFeedback()

    expect(statusOf(entries)).toEqual([
      { id: notPicked, picked: false, shownOnSite: false },
      { id: hiddenPick, picked: true, shownOnSite: false },
      { id: picked, picked: true, shownOnSite: true },
    ])
  })

  it('marks which Feedback the site shows in Automatic mode, whatever was picked', async () => {
    const { cafe } = createTestCafe()
    const ids: number[] = []
    for (let i = 0; i < 6; i++) ids.push(await sendGeneral(cafe))
    const withoutConsent = await sendGeneral(cafe, { publishingConsent: false })
    await cafe.pickFeaturedReview(ids[0])

    const { entries } = await cafe.listFeedback()

    // Automatic shows the five newest of equal Rating, so the oldest (and picked) one is left out.
    expect(statusOf(entries)).toEqual([
      { id: withoutConsent, picked: false, shownOnSite: false },
      ...ids
        .slice(1)
        .reverse()
        .map((id) => ({ id, picked: false, shownOnSite: true })),
      { id: ids[0], picked: true, shownOnSite: false },
    ])
  })
})
