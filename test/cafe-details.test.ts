import { describe, expect, it } from 'vitest'
import type { CafeDetails } from '../src/server/cafe'
import { createTestCafe } from './support/test-cafe'

const newDetails: CafeDetails = {
  name: 'كافيه أهل السنة',
  tagline: 'أطيب قهوة في المدينة',
  heroTitle: 'أهلًا بكم',
  heroSubtitle: 'قهوة مختصة وحلويات بيتية',
  address: '12 شارع النصر، المنصورة',
  phone: '+20 100 123 4567',
  whatsapp: 'https://wa.me/201001234567',
  facebook: 'https://www.facebook.com/ahlalsunnahcafe',
  instagram: 'https://www.instagram.com/ahlalsunnahcafe',
  workingHours: 'يوميًا من 8 صباحًا حتى 12 منتصف الليل',
}

describe('Café Details', () => {
  it('reads the seeded placeholder Café Details', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.getCafeDetails()).toEqual({
      name: 'كافيه أهل السنة',
      tagline: 'قهوة طيبة .. في أجواء مميزة',
      heroTitle: 'كافيه أهل السنة',
      heroSubtitle: 'قهوة طيبة .. في أجواء مميزة',
      address: '',
      phone: '',
      whatsapp: '',
      facebook: '',
      instagram: '',
      workingHours: '',
    })
  })

  it('the Owner updates every Café Details field and the website reads the new values', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.updateCafeDetails(newDetails)

    expect(result).toEqual({ ok: true, message: 'تم حفظ بيانات الكافيه.', cafeDetails: newDetails })
    expect(await cafe.getCafeDetails()).toEqual(newDetails)
  })

  it('trims every field before saving', async () => {
    const { cafe } = createTestCafe()

    await cafe.updateCafeDetails({ ...newDetails, name: '  كافيه أهل السنة \n', address: '  ', workingHours: ' كل يوم ' })

    expect(await cafe.getCafeDetails()).toEqual({ ...newDetails, address: '', workingHours: 'كل يوم' })
  })

  it('refuses to save without a café name or hero title, and keeps the old Café Details', async () => {
    const { cafe } = createTestCafe()
    const before = await cafe.getCafeDetails()

    expect(await cafe.updateCafeDetails({ ...newDetails, name: '   ' })).toEqual({
      ok: false,
      field: 'name',
      message: 'يرجى كتابة اسم الكافيه.',
    })
    expect(await cafe.updateCafeDetails({ ...newDetails, heroTitle: '' })).toEqual({
      ok: false,
      field: 'heroTitle',
      message: 'يرجى كتابة عنوان الواجهة.',
    })
    expect(await cafe.getCafeDetails()).toEqual(before)
  })

  it('refuses text longer than each field allows', async () => {
    const { cafe } = createTestCafe()
    const before = await cafe.getCafeDetails()

    expect(await cafe.updateCafeDetails({ ...newDetails, name: 'ق'.repeat(60) })).toMatchObject({ ok: true })
    expect(await cafe.updateCafeDetails({ ...newDetails, name: 'ق'.repeat(61) })).toEqual({
      ok: false,
      field: 'name',
      message: 'اسم الكافيه طويل جدًا (60 حرفًا كحد أقصى).',
    })
    expect(await cafe.updateCafeDetails({ ...newDetails, heroSubtitle: 'ق'.repeat(201) })).toEqual({
      ok: false,
      field: 'heroSubtitle',
      message: 'وصف الواجهة طويل جدًا (200 حرف كحد أقصى).',
    })
    expect(await cafe.updateCafeDetails({ ...newDetails, workingHours: 'ق'.repeat(201) })).toEqual({
      ok: false,
      field: 'workingHours',
      message: 'مواعيد العمل طويلة جدًا (200 حرف كحد أقصى).',
    })
    expect(await cafe.getCafeDetails()).toEqual({ ...before, ...newDetails, name: 'ق'.repeat(60) })
  })

  it('accepts a phone number typed in Arabic-Indic digits and saves it in 0-9', async () => {
    const { cafe } = createTestCafe()

    await cafe.updateCafeDetails({ ...newDetails, phone: '٠١٠٠ ١٢٣ ٤٥٦٧' })

    expect((await cafe.getCafeDetails()).phone).toBe('0100 123 4567')
  })

  it('refuses a phone number that is not 8 to 15 digits, but allows leaving it empty', async () => {
    const { cafe } = createTestCafe()
    const refusal = { ok: false, field: 'phone', message: 'يرجى إدخال رقم هاتف صحيح أو ترك الحقل فارغًا.' }

    for (const phone of ['1234567', '1234567890123456', 'اتصل بنا', '010-abc-4567']) {
      expect(await cafe.updateCafeDetails({ ...newDetails, phone })).toEqual(refusal)
    }
    expect(await cafe.updateCafeDetails({ ...newDetails, phone: '' })).toMatchObject({ ok: true })
  })

  it('refuses WhatsApp, Facebook and Instagram links that are not https web addresses', async () => {
    const { cafe } = createTestCafe()
    const before = await cafe.getCafeDetails()
    const notLinks = ['javascript:alert(1)', 'http://wa.me/201001234567', 'wa.me/201001234567', 'https://', 'https://localhost', '01001234567']

    for (const link of notLinks) {
      expect(await cafe.updateCafeDetails({ ...newDetails, whatsapp: link })).toEqual({
        ok: false,
        field: 'whatsapp',
        message: 'يرجى إدخال رابط واتساب صحيح يبدأ بـ https:// أو ترك الحقل فارغًا.',
      })
      expect(await cafe.updateCafeDetails({ ...newDetails, facebook: link })).toEqual({
        ok: false,
        field: 'facebook',
        message: 'يرجى إدخال رابط فيسبوك صحيح يبدأ بـ https:// أو ترك الحقل فارغًا.',
      })
      expect(await cafe.updateCafeDetails({ ...newDetails, instagram: link })).toEqual({
        ok: false,
        field: 'instagram',
        message: 'يرجى إدخال رابط إنستجرام صحيح يبدأ بـ https:// أو ترك الحقل فارغًا.',
      })
    }
    expect(await cafe.getCafeDetails()).toEqual(before)
  })

  it('allows leaving the links empty, so the website hides them', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.updateCafeDetails({ ...newDetails, whatsapp: '', facebook: ' ', instagram: '' })

    expect(result).toMatchObject({ ok: true })
    expect(await cafe.getCafeDetails()).toMatchObject({ whatsapp: '', facebook: '', instagram: '' })
  })

  it('treats missing or non-text fields from the network as empty', async () => {
    const { cafe } = createTestCafe()
    const untrusted = { ...newDetails, tagline: 42, address: undefined, instagram: { href: 'x' } } as unknown as CafeDetails

    expect(await cafe.updateCafeDetails(untrusted)).toMatchObject({ ok: true })
    expect(await cafe.getCafeDetails()).toEqual({ ...newDetails, tagline: '', address: '', instagram: '' })
    expect(await cafe.updateCafeDetails({ heroTitle: 'عنوان' } as unknown as CafeDetails)).toMatchObject({ ok: false, field: 'name' })
  })
})
