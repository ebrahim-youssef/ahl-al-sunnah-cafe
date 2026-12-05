import { describe, expect, it } from 'vitest'
import { createTestCafe } from './support/test-cafe'

const categoryNames = async (cafe: ReturnType<typeof createTestCafe>['cafe']) =>
  (await cafe.getPublicMenu()).map((category) => category.name)

describe('Categories', () => {
  it('adds a Category at the end of the Menu, with no Menu Items', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.addCategory({ name: '  المخبوزات ' })

    expect(result).toEqual({ ok: true, message: expect.any(String), category: { id: expect.any(Number), name: 'المخبوزات' } })
    const menu = await cafe.getPublicMenu()
    expect(menu.at(-1)).toEqual({ id: expect.any(Number), name: 'المخبوزات', menuItems: [] })
  })

  it('refuses a Category with an empty name, in Arabic, and adds nothing', async () => {
    const { cafe } = createTestCafe()

    const result = await cafe.addCategory({ name: '   ' })

    expect(result).toEqual({ ok: false, message: 'يرجى كتابة اسم القسم.' })
    expect(await categoryNames(cafe)).toHaveLength(5)
  })

  it('renames a Category, keeping its place and Menu Items', async () => {
    const { cafe } = createTestCafe()
    const [hot] = await cafe.getPublicMenu()

    const result = await cafe.renameCategory(hot.id, { name: 'مشروبات ساخنة' })

    expect(result).toMatchObject({ ok: true })
    const [renamed] = await cafe.getPublicMenu()
    expect(renamed).toEqual({ ...hot, name: 'مشروبات ساخنة' })
  })

  it('refuses to rename a Category to an empty name', async () => {
    const { cafe } = createTestCafe()
    const [hot] = await cafe.getPublicMenu()

    expect(await cafe.renameCategory(hot.id, { name: '' })).toEqual({ ok: false, message: 'يرجى كتابة اسم القسم.' })
    expect((await categoryNames(cafe))[0]).toBe('المشروبات الساخنة')
  })

  it('refuses to rename a Category that no longer exists', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.renameCategory(999, { name: 'أي اسم' })).toEqual({ ok: false, message: 'هذا القسم لم يعد موجودًا.' })
  })

  it('moves a Category one place earlier or later, and the tab order follows', async () => {
    const { cafe } = createTestCafe()
    const [, cold, coffee] = await cafe.getPublicMenu()

    expect(await cafe.moveCategory(coffee.id, 'earlier')).toMatchObject({ ok: true })
    expect(await categoryNames(cafe)).toEqual(['المشروبات الساخنة', 'القهوة', 'المشروبات الباردة', 'العصائر', 'الحلويات'])

    await cafe.moveCategory(cold.id, 'later')
    await cafe.moveCategory(cold.id, 'later')
    expect(await categoryNames(cafe)).toEqual(['المشروبات الساخنة', 'القهوة', 'العصائر', 'الحلويات', 'المشروبات الباردة'])
  })

  it('leaves the order alone when the first Category is moved earlier or the last later', async () => {
    const { cafe } = createTestCafe()
    const menu = await cafe.getPublicMenu()

    expect(await cafe.moveCategory(menu[0].id, 'earlier')).toMatchObject({ ok: true })
    expect(await cafe.moveCategory(menu[4].id, 'later')).toMatchObject({ ok: true })

    expect(await categoryNames(cafe)).toEqual(menu.map((c) => c.name))
  })

  it('puts a newly added Category after Categories that were reordered', async () => {
    const { cafe } = createTestCafe()
    const menu = await cafe.getPublicMenu()
    await cafe.moveCategory(menu[4].id, 'earlier')

    await cafe.addCategory({ name: 'المخبوزات' })

    expect((await categoryNames(cafe)).at(-1)).toBe('المخبوزات')
  })

  it('refuses to move a Category that no longer exists', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.moveCategory(999, 'earlier')).toEqual({ ok: false, message: 'هذا القسم لم يعد موجودًا.' })
  })

  it('refuses, in Arabic, to delete a Category that still has Menu Items', async () => {
    const { cafe } = createTestCafe()
    const [hot] = await cafe.getPublicMenu()

    const result = await cafe.deleteCategory(hot.id)

    expect(result).toEqual({ ok: false, message: 'لا يمكن حذف قسم فيه أصناف. انقل الأصناف أو احذفها أولًا.' })
    expect(await cafe.getPublicMenu()).toContainEqual(hot)
  })

  it('deletes an empty Category', async () => {
    const { cafe } = createTestCafe()
    const added = await cafe.addCategory({ name: 'المخبوزات' })
    if (!added.ok) throw new Error(added.message)

    expect(await cafe.deleteCategory(added.category.id)).toMatchObject({ ok: true })

    expect(await categoryNames(cafe)).not.toContain('المخبوزات')
  })

  it('refuses to delete a Category that no longer exists', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.deleteCategory(999)).toEqual({ ok: false, message: 'هذا القسم لم يعد موجودًا.' })
  })
})

const latte = {
  name: 'لاتيه',
  price: 45,
  imageUrl: 'https://example.com/images/latte.jpg',
  description: 'إسبريسو مع حليب مبخر',
  available: true,
}

describe('Menu Items', () => {
  it('adds a Menu Item at the end of its Category', async () => {
    const { cafe } = createTestCafe()
    const [hot] = await cafe.getPublicMenu()

    const result = await cafe.addMenuItem({ ...latte, categoryId: hot.id, name: ' لاتيه ', description: '  إسبريسو مع حليب مبخر ' })

    const stored = { id: expect.any(Number), ...latte }
    expect(result).toEqual({ ok: true, message: expect.any(String), menuItem: { ...stored, categoryId: hot.id } })
    const [hotAfter] = await cafe.getPublicMenu()
    expect(hotAfter.menuItems).toHaveLength(4)
    expect(hotAfter.menuItems[3]).toEqual(stored)
  })

  it('adds a Menu Item without a description, unavailable, priced on request', async () => {
    const { cafe } = createTestCafe()
    const [, cold] = await cafe.getPublicMenu()

    await cafe.addMenuItem({ categoryId: cold.id, name: 'موهيتو', price: 0, imageUrl: '/images/mojito.jpg', available: false })

    const [, coldAfter] = await cafe.getPublicMenu()
    expect(coldAfter.menuItems.at(-1)).toEqual({
      id: expect.any(Number),
      name: 'موهيتو',
      price: 0,
      imageUrl: '/images/mojito.jpg',
      description: '',
      available: false,
    })
  })

  it.each([
    ['an empty name', { name: '  ' }, 'يرجى كتابة اسم الصنف.'],
    ['a negative price', { price: -5 }, 'يرجى إدخال السعر بالجنيه كرقم صحيح (0 يعني «السعر عند الطلب»).'],
    ['a non-integer price', { price: 12.5 }, 'يرجى إدخال السعر بالجنيه كرقم صحيح (0 يعني «السعر عند الطلب»).'],
    ['a price that is not a number', { price: 'خمسون' }, 'يرجى إدخال السعر بالجنيه كرقم صحيح (0 يعني «السعر عند الطلب»).'],
    ['a missing price', { price: '' }, 'يرجى إدخال السعر بالجنيه كرقم صحيح (0 يعني «السعر عند الطلب»).'],
    ['a malformed image link', { imageUrl: 'not a link' }, 'يرجى إدخال رابط صورة صحيح يبدأ بـ https:// أو /.'],
    ['an image link that is not http(s)', { imageUrl: 'javascript:alert(1)' }, 'يرجى إدخال رابط صورة صحيح يبدأ بـ https:// أو /.'],
    ['a plain http image link', { imageUrl: 'http://example.com/latte.jpg' }, 'يرجى إدخال رابط صورة صحيح يبدأ بـ https:// أو /.'],
    ['a protocol-relative image link', { imageUrl: '//evil.example/x.jpg' }, 'يرجى إدخال رابط صورة صحيح يبدأ بـ https:// أو /.'],
    ['an empty image link', { imageUrl: '' }, 'يرجى إدخال رابط صورة صحيح يبدأ بـ https:// أو /.'],
    ['a Category that does not exist', { categoryId: 999 }, 'هذا القسم لم يعد موجودًا.'],
  ])('refuses a Menu Item with %s, in Arabic, and adds nothing', async (_, change, message) => {
    const { cafe } = createTestCafe()
    const before = await cafe.getPublicMenu()

    const result = await cafe.addMenuItem({ ...latte, categoryId: before[0].id, ...change })

    expect(result).toEqual({ ok: false, message })
    expect(await cafe.getPublicMenu()).toEqual(before)
  })

  it('accepts a price typed as text, including Arabic-Indic and Persian digits', async () => {
    const { cafe } = createTestCafe()
    const [hot] = await cafe.getPublicMenu()

    const fromLatin = await cafe.addMenuItem({ ...latte, categoryId: hot.id, price: ' 60 ' })
    const fromArabic = await cafe.addMenuItem({ ...latte, categoryId: hot.id, price: '٧٥' })
    const fromPersian = await cafe.addMenuItem({ ...latte, categoryId: hot.id, price: '۴۵' })

    expect(fromLatin).toMatchObject({ ok: true, menuItem: { price: 60 } })
    expect(fromArabic).toMatchObject({ ok: true, menuItem: { price: 75 } })
    expect(fromPersian).toMatchObject({ ok: true, menuItem: { price: 45 } })
  })

  it('edits every field of a Menu Item, keeping its place in its Category', async () => {
    const { cafe } = createTestCafe()
    const [hot] = await cafe.getPublicMenu()
    const second = hot.menuItems[1]

    const result = await cafe.updateMenuItem(second.id, { ...latte, categoryId: hot.id, available: false })

    expect(result).toEqual({ ok: true, message: expect.any(String), menuItem: { id: second.id, categoryId: hot.id, ...latte, available: false } })
    const [hotAfter] = await cafe.getPublicMenu()
    expect(hotAfter.menuItems.map((item) => item.id)).toEqual(hot.menuItems.map((item) => item.id))
    expect(hotAfter.menuItems[1]).toEqual({ id: second.id, ...latte, available: false })
  })

  it('moves a Menu Item to the end of another Category when its Category changes', async () => {
    const { cafe } = createTestCafe()
    const [hot, cold] = await cafe.getPublicMenu()
    const moving = hot.menuItems[0]

    await cafe.updateMenuItem(moving.id, { ...moving, categoryId: cold.id })

    const [hotAfter, coldAfter] = await cafe.getPublicMenu()
    expect(hotAfter.menuItems.map((item) => item.id)).toEqual([hot.menuItems[1].id, hot.menuItems[2].id])
    expect(coldAfter.menuItems.map((item) => item.id)).toEqual([...cold.menuItems.map((item) => item.id), moving.id])
  })

  it('refuses an edit with invalid fields and changes nothing', async () => {
    const { cafe } = createTestCafe()
    const before = await cafe.getPublicMenu()
    const item = before[0].menuItems[0]

    expect(await cafe.updateMenuItem(item.id, { ...item, categoryId: before[0].id, price: -1 })).toEqual({
      ok: false,
      message: 'يرجى إدخال السعر بالجنيه كرقم صحيح (0 يعني «السعر عند الطلب»).',
    })
    expect(await cafe.updateMenuItem(item.id, { ...item, categoryId: 999 })).toEqual({ ok: false, message: 'هذا القسم لم يعد موجودًا.' })
    expect(await cafe.getPublicMenu()).toEqual(before)
  })

  it('refuses to edit a Menu Item that no longer exists', async () => {
    const { cafe } = createTestCafe()
    const [hot] = await cafe.getPublicMenu()

    expect(await cafe.updateMenuItem(999, { ...latte, categoryId: hot.id })).toEqual({ ok: false, message: 'هذا الصنف لم يعد موجودًا.' })
  })

  it('moves a Menu Item one place earlier or later within its Category only', async () => {
    const { cafe } = createTestCafe()
    const [hot, cold] = await cafe.getPublicMenu()
    const [a, b, c] = hot.menuItems.map((item) => item.id)

    expect(await cafe.moveMenuItem(c, 'earlier')).toMatchObject({ ok: true })
    expect(await cafe.moveMenuItem(a, 'later')).toMatchObject({ ok: true })

    const [hotAfter, coldAfter] = await cafe.getPublicMenu()
    expect(hotAfter.menuItems.map((item) => item.id)).toEqual([c, a, b])
    expect(coldAfter).toEqual(cold)
  })

  it('leaves the order alone when the first Menu Item is moved earlier or the last later', async () => {
    const { cafe } = createTestCafe()
    const before = await cafe.getPublicMenu()
    const items = before[0].menuItems

    await cafe.moveMenuItem(items[0].id, 'earlier')
    await cafe.moveMenuItem(items[2].id, 'later')

    expect(await cafe.getPublicMenu()).toEqual(before)
  })

  it('refuses to move a Menu Item that no longer exists', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.moveMenuItem(999, 'later')).toEqual({ ok: false, message: 'هذا الصنف لم يعد موجودًا.' })
  })

  it('marks a Menu Item unavailable and available again, leaving everything else alone', async () => {
    const { cafe } = createTestCafe()
    const before = await cafe.getPublicMenu()
    const item = before[0].menuItems[1]

    expect(await cafe.setMenuItemAvailability(item.id, false)).toMatchObject({ ok: true })
    const [hot] = await cafe.getPublicMenu()
    expect(hot.menuItems[1]).toEqual({ ...item, available: false })

    await cafe.setMenuItemAvailability(item.id, true)
    expect(await cafe.getPublicMenu()).toEqual(before)
  })

  it('refuses to change the availability of a Menu Item that no longer exists', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.setMenuItemAvailability(999, false)).toEqual({ ok: false, message: 'هذا الصنف لم يعد موجودًا.' })
  })

  it('deletes a Menu Item, after which its emptied Category can be deleted too', async () => {
    const { cafe } = createTestCafe()
    const menu = await cafe.getPublicMenu()
    const desserts = menu[4]

    expect(await cafe.deleteMenuItem(desserts.menuItems[0].id)).toMatchObject({ ok: true })
    expect((await cafe.getPublicMenu())[4].menuItems).toEqual([])

    expect(await cafe.deleteCategory(desserts.id)).toMatchObject({ ok: true })
    expect(await categoryNames(cafe)).toEqual(menu.slice(0, 4).map((c) => c.name))
  })

  it('refuses to delete a Menu Item that no longer exists', async () => {
    const { cafe } = createTestCafe()

    expect(await cafe.deleteMenuItem(999)).toEqual({ ok: false, message: 'هذا الصنف لم يعد موجودًا.' })
  })
})
