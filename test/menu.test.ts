import { describe, expect, it } from 'vitest'
import { createTestCafe } from './support/test-cafe'

describe('public Menu', () => {
  it('lists the seeded Categories in order, each with its Menu Items', async () => {
    const { cafe } = createTestCafe()

    const menu = await cafe.getPublicMenu()

    expect(menu.map((category) => category.name)).toEqual([
      'المشروبات الساخنة',
      'المشروبات الباردة',
      'القهوة',
      'العصائر',
      'الحلويات',
    ])
    expect(menu[0].menuItems.map((item) => item.imageUrl)).toEqual([
      '/images/menu-placeholder-1.jpg',
      '/images/menu-placeholder-2.jpg',
      '/images/menu-placeholder-3.jpg',
    ])
    expect(menu[0].menuItems[0]).toEqual({
      id: expect.any(Number),
      name: 'اسم المنتج',
      price: 0,
      imageUrl: '/images/menu-placeholder-1.jpg',
      description: 'وصف قصير للمنتج يوضع هنا',
      available: true,
    })
  })

  it('follows the stored order, not the order things were added', async () => {
    const { cafe } = createTestCafe()
    const [a, b, c, d, e] = await cafe.getPublicMenu()
    // Reverse the Categories, and the first Category's Menu Items, by moving each one earlier.
    for (const [moved, places] of [[e, 4], [d, 3], [c, 2], [b, 1]] as const) {
      for (let i = 0; i < places; i++) await cafe.moveCategory(moved.id, 'earlier')
    }
    const [, second, third] = a.menuItems
    await cafe.moveMenuItem(third.id, 'earlier')
    await cafe.moveMenuItem(third.id, 'earlier')
    await cafe.moveMenuItem(second.id, 'earlier')

    const menu = await cafe.getPublicMenu()

    expect(menu.map((category) => category.name)).toEqual([
      'الحلويات',
      'العصائر',
      'القهوة',
      'المشروبات الباردة',
      'المشروبات الساخنة',
    ])
    expect(menu[4].menuItems.map((item) => item.imageUrl)).toEqual([
      '/images/menu-placeholder-3.jpg',
      '/images/menu-placeholder-2.jpg',
      '/images/menu-placeholder-1.jpg',
    ])
  })

  it('still lists an unavailable Menu Item, marked as not available', async () => {
    const { cafe } = createTestCafe()
    const [, cold] = await cafe.getPublicMenu()
    await cafe.setMenuItemAvailability(cold.menuItems[0].id, false)

    const menu = await cafe.getPublicMenu()

    expect(menu[1].menuItems.map((item) => [item.imageUrl, item.available])).toEqual([
      ['/images/menu-placeholder-4.jpg', false],
      ['/images/menu-placeholder-5.jpg', true],
    ])
  })
})
