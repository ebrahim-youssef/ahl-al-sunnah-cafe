import { describe, expect, it } from 'vitest'
import { createTestCafe } from './support/test-cafe'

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
})
