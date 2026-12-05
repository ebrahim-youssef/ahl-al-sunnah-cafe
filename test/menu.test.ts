import { env } from 'cloudflare:workers'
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
    // Arranged with SQL until the Menu-editing operations exist (reorder Categories / Menu Items).
    await env.DB.batch([
      env.DB.prepare(`UPDATE category SET sort_order = 6 - sort_order`),
      env.DB.prepare(`UPDATE menu_item SET sort_order = 4 - sort_order WHERE category_id = 1`),
    ])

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
    await env.DB.prepare(
      `UPDATE menu_item SET available = 0 WHERE image_url = '/images/menu-placeholder-4.jpg'`,
    ).run()

    const menu = await cafe.getPublicMenu()

    expect(menu[1].menuItems.map((item) => [item.imageUrl, item.available])).toEqual([
      ['/images/menu-placeholder-4.jpg', false],
      ['/images/menu-placeholder-5.jpg', true],
    ])
  })
})
