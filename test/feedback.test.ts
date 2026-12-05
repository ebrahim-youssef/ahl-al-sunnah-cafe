import { describe, expect, it } from 'vitest'
import { createTestCafe } from './support/test-cafe'

describe('submitting Feedback', () => {
  it('stores a valid Suggestion and thanks the Visitor', async () => {
    const { cafe } = createTestCafe({ now: '2026-03-04T12:30:00Z' })

    const result = await cafe.submitFeedback({
      type: 'suggestion',
      message: 'أقترح إضافة قهوة تركي بالهيل',
      name: 'أحمد علي',
      phone: '01012345678',
    })

    expect(result).toEqual({
      ok: true,
      message: 'تم إرسال رسالتك بنجاح. شكرًا لمشاركتنا رأيك.',
      feedback: {
        id: expect.any(Number),
        type: 'suggestion',
        rating: null,
        message: 'أقترح إضافة قهوة تركي بالهيل',
        name: 'أحمد علي',
        phone: '01012345678',
        publishingConsent: false,
        hidden: false,
        createdAt: new Date('2026-03-04T12:30:00Z'),
      },
    })
  })
})

describe('Feedback Type', () => {
  it.each(['review', '', undefined])('refuses an unknown Feedback Type (%j)', async (type) => {
    const { cafe } = createTestCafe()

    // Input arrives untrusted from the network, so the type system cannot be relied on here.
    const result = await cafe.submitFeedback({ type, rating: 5, message: 'المكان جميل والخدمة ممتازة' } as never)

    expect(result).toEqual({ ok: false, message: 'يرجى اختيار نوع الرسالة: اقتراح أو شكوى أو رأي عام.' })
  })
})

describe('message', () => {
  it.each(['', '   '])('is required (%j)', async (message) => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'suggestion', message })

    expect(result).toEqual({ ok: false, message: 'يرجى كتابة رسالتك قبل الإرسال.' })
  })

  it('must be at least 10 characters, not counting surrounding spaces', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'suggestion', message: '   قهوة حلوة  ' })

    expect(result).toEqual({ ok: false, message: 'يرجى كتابة رسالة أوضح (10 أحرف على الأقل).' })
  })

  it('may be up to 1000 characters', async () => {
    const { cafe } = createTestCafe()

    const accepted = await cafe.submitFeedback({ type: 'suggestion', message: 'ق'.repeat(1000) })
    const refused = await cafe.submitFeedback({ type: 'suggestion', message: 'ق'.repeat(1001) })

    expect(accepted.ok).toBe(true)
    expect(refused).toEqual({ ok: false, message: 'الرسالة طويلة جدًا (1000 حرف كحد أقصى).' })
  })

  it('is stored without surrounding spaces', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'suggestion', message: '  أقترح إضافة مشروبات باردة  \n' })

    expect(result).toMatchObject({ ok: true, feedback: { message: 'أقترح إضافة مشروبات باردة' } })
  })
})

describe('name and phone', () => {
  it('are optional', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'suggestion', message: 'أقترح إضافة مشروبات باردة', name: '  ', phone: '' })

    expect(result).toMatchObject({ ok: true, feedback: { name: '', phone: '' } })
  })

  it.each(['01012345678', '+20 101 234 5678', '010-1234-5678'])('accepts the phone number %j', async (phone) => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'suggestion', message: 'أقترح إضافة مشروبات باردة', phone: ` ${phone} ` })

    expect(result).toMatchObject({ ok: true, feedback: { phone } })
  })

  it('accepts a phone number typed in Arabic-Indic digits, storing it in Western digits', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'suggestion', message: 'أقترح إضافة مشروبات باردة', phone: '٠١٠١٢٣٤٥٦٧٨' })

    expect(result).toMatchObject({ ok: true, feedback: { phone: '01012345678' } })
  })

  it.each(['12345', 'my number', '0101234567890123', '010x2345678'])('refuses the phone number %j', async (phone) => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'suggestion', message: 'أقترح إضافة مشروبات باردة', phone })

    expect(result).toEqual({ ok: false, message: 'يرجى إدخال رقم هاتف صحيح أو ترك الحقل فارغًا.' })
  })

  it('refuses a name longer than 100 characters', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'suggestion', message: 'أقترح إضافة مشروبات باردة', name: 'م'.repeat(101) })

    expect(result).toEqual({ ok: false, message: 'الاسم طويل جدًا (100 حرف كحد أقصى).' })
  })
})

describe('Rating rules', () => {
  it('refuses General Feedback without a Rating', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'general', message: 'المكان جميل والخدمة ممتازة' })

    expect(result).toEqual({ ok: false, message: 'يرجى اختيار تقييم من 1 إلى 5 نجوم.' })
  })

  it('accepts a Complaint without a Rating', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'complaint', message: 'الطلب وصل باردًا للأسف' })

    expect(result).toMatchObject({ ok: true, feedback: { type: 'complaint', rating: null } })
  })

  it('keeps the optional Rating a Visitor gives a Complaint', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'complaint', rating: 2, message: 'الطلب وصل باردًا للأسف' })

    expect(result).toMatchObject({ ok: true, feedback: { type: 'complaint', rating: 2 } })
  })

  it.each([0, 6, 2.5, -1])('refuses a Rating of %s', async (rating) => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'suggestion', rating, message: 'أقترح إضافة حلويات شرقية' })

    expect(result).toEqual({ ok: false, message: 'يرجى اختيار تقييم من 1 إلى 5 نجوم.' })
  })
})

describe('Publishing Consent', () => {
  it('is stored with General Feedback when the Visitor gives it', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({
      type: 'general',
      rating: 5,
      message: 'أفضل قهوة في المنطقة',
      publishingConsent: true,
    })

    expect(result).toMatchObject({ ok: true, feedback: { type: 'general', rating: 5, publishingConsent: true } })
  })

  it('is not given unless the Visitor ticks it', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({ type: 'general', rating: 4, message: 'تجربة جيدة بشكل عام' })

    expect(result).toMatchObject({ ok: true, feedback: { publishingConsent: false } })
  })

  it('is never stored with a Complaint, which can never be published', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.submitFeedback({
      type: 'complaint',
      message: 'الطلب تأخر أكثر من نصف ساعة',
      publishingConsent: true,
    })

    expect(result).toMatchObject({ ok: true, feedback: { type: 'complaint', publishingConsent: false } })
  })
})
