import { and, asc, eq, max, notExists } from 'drizzle-orm'
import { category, menuItem } from '../schema'
import type { BatchItem } from 'drizzle-orm/batch'
import type { CafeContext } from './context'

/** What the Owner types for a Category. Arrives untrusted from the network. */
export interface CategoryInput {
  name: string
}

/** One place earlier (towards the start of the Menu) or later. */
export type MoveDirection = 'earlier' | 'later'

export interface EditedCategory {
  id: number
  name: string
}

/**
 * What the Owner fills in for a Menu Item. Arrives untrusted from the network (a price may
 * even come as typed text), so every field is checked rather than trusted.
 */
export interface MenuItemInput {
  categoryId: number
  name: string
  /** Whole Egyptian pounds; 0 means «السعر عند الطلب». */
  price: number | string
  /** An http(s) link, or a path on this site such as `/images/latte.jpg`. */
  imageUrl: string
  description?: string
  /** Defaults to available. */
  available?: boolean
}

export interface EditedMenuItem {
  id: number
  categoryId: number
  name: string
  price: number
  imageUrl: string
  description: string
  available: boolean
}

const editedMenuItemColumns = {
  id: menuItem.id,
  name: menuItem.name,
  price: menuItem.price,
  imageUrl: menuItem.imageUrl,
  description: menuItem.description,
  available: menuItem.available,
  categoryId: menuItem.categoryId,
}

/** `message` is Arabic text to show the Owner either way. */
export type MenuEditResult<T = object> = ({ ok: true; message: string } & T) | { ok: false; message: string }

const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const refuse = (message: string) => ({ ok: false as const, message })

const CATEGORY_GONE = 'هذا القسم لم يعد موجودًا.'
const MENU_ITEM_GONE = 'هذا الصنف لم يعد موجودًا.'

/**
 * `orderedIds` with `id` swapped with its neighbour in `direction` (unchanged at either end),
 * or null when `id` is not in the list.
 */
function moveOnePlace(orderedIds: number[], id: number, direction: MoveDirection): number[] | null {
  const from = orderedIds.indexOf(id)
  if (from === -1) return null
  const to = direction === 'earlier' ? from - 1 : from + 1
  if (to < 0 || to >= orderedIds.length) return orderedIds
  const reordered = [...orderedIds]
  ;[reordered[from], reordered[to]] = [reordered[to], reordered[from]]
  return reordered
}

const PRICE_REFUSED = 'يرجى إدخال السعر بالجنيه كرقم صحيح (0 يعني «السعر عند الطلب»).'
const IMAGE_LINK_REFUSED = 'يرجى إدخال رابط صورة صحيح يبدأ بـ https:// أو /.'

/** Whole pounds >= 0 from a number or typed text (Latin or Arabic-Indic digits), else null. */
function wholePounds(value: unknown): number | null {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value >= 0 ? value : null
  if (typeof value !== 'string') return null
  const digits = value.trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
  if (!/^\d+$/.test(digits)) return null
  const price = Number(digits)
  return Number.isSafeInteger(price) ? price : null
}

/** An absolute http(s) URL, or a path on this site (never `//host` or `/\host`, which leave it). */
function isImageLink(link: string) {
  if (/\s/.test(link)) return false
  if (link.startsWith('/')) return !/^\/[/\\]/.test(link)
  try {
    const url = new URL(link)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

/** Checks everything about a Menu Item except that its Category exists. */
function checkMenuItem(input: MenuItemInput) {
  const name = asText(input?.name)
  if (!name) return refuse('يرجى كتابة اسم الصنف.')
  const price = wholePounds(input?.price)
  if (price === null) return refuse(PRICE_REFUSED)
  const imageUrl = asText(input?.imageUrl)
  if (!isImageLink(imageUrl)) return refuse(IMAGE_LINK_REFUSED)
  return {
    ok: true as const,
    fields: {
      categoryId: Number(input?.categoryId),
      name,
      price,
      imageUrl,
      description: asText(input?.description),
      available: input?.available !== false,
    },
  }
}

function categoryName(input: CategoryInput) {
  const name = asText(input?.name)
  if (!name) return refuse('يرجى كتابة اسم القسم.')
  return { ok: true as const, name }
}

export function menuEditingOperations({ db }: CafeContext) {
  /** Stores `orderedIds` as sort orders 1..n in one batch. */
  async function renumber(orderedIds: number[], update: (id: number, sortOrder: number) => BatchItem<'sqlite'>) {
    const [first, ...rest] = orderedIds.map((id, index) => update(id, index + 1))
    if (first) await db.batch([first, ...rest])
  }

  async function categoryExists(id: number) {
    const rows = await db.select({ id: category.id }).from(category).where(eq(category.id, id))
    return rows.length > 0
  }

  async function nextMenuItemSortOrder(categoryId: number) {
    const [{ last }] = await db
      .select({ last: max(menuItem.sortOrder) })
      .from(menuItem)
      .where(eq(menuItem.categoryId, categoryId))
    return (last ?? 0) + 1
  }

  return {
    /** Adds a Category at the end of the Menu. */
    async addCategory(input: CategoryInput): Promise<MenuEditResult<{ category: EditedCategory }>> {
      const checked = categoryName(input)
      if (!checked.ok) return checked
      const { name } = checked
      const [{ last }] = await db.select({ last: max(category.sortOrder) }).from(category)
      const [added] = await db
        .insert(category)
        .values({ name, sortOrder: (last ?? 0) + 1 })
        .returning({ id: category.id, name: category.name })
      return { ok: true, message: 'تمت إضافة القسم.', category: added }
    },

    async renameCategory(id: number, input: CategoryInput): Promise<MenuEditResult<{ category: EditedCategory }>> {
      const checked = categoryName(input)
      if (!checked.ok) return checked
      const [renamed] = await db
        .update(category)
        .set({ name: checked.name })
        .where(eq(category.id, id))
        .returning({ id: category.id, name: category.name })
      if (!renamed) return refuse(CATEGORY_GONE)
      return { ok: true, message: 'تم تغيير اسم القسم.', category: renamed }
    },

    /** Moves a Category one place earlier or later in the Menu (its tab order on the website). */
    async moveCategory(id: number, direction: MoveDirection): Promise<MenuEditResult> {
      const rows = await db.select({ id: category.id }).from(category).orderBy(asc(category.sortOrder), asc(category.id))
      const reordered = moveOnePlace(rows.map((row) => row.id), id, direction)
      if (!reordered) return refuse(CATEGORY_GONE)
      await renumber(reordered, (rowId, sortOrder) =>
        db.update(category).set({ sortOrder }).where(eq(category.id, rowId)),
      )
      return { ok: true, message: 'تم تغيير ترتيب الأقسام.' }
    },

    /** Deletes a Category, but only once it has no Menu Items left. */
    async deleteCategory(id: number): Promise<MenuEditResult> {
      const deleted = await db
        .delete(category)
        .where(
          and(
            eq(category.id, id),
            notExists(db.select({ id: menuItem.id }).from(menuItem).where(eq(menuItem.categoryId, id))),
          ),
        )
        .returning({ id: category.id })
      if (deleted.length > 0) return { ok: true, message: 'تم حذف القسم.' }
      if (!(await categoryExists(id))) return refuse(CATEGORY_GONE)
      return refuse('لا يمكن حذف قسم فيه أصناف. انقل الأصناف أو احذفها أولًا.')
    },

    /** Adds a Menu Item at the end of its Category. */
    async addMenuItem(input: MenuItemInput): Promise<MenuEditResult<{ menuItem: EditedMenuItem }>> {
      const checked = checkMenuItem(input)
      if (!checked.ok) return checked
      const { fields } = checked
      if (!(await categoryExists(fields.categoryId))) return refuse(CATEGORY_GONE)
      const [added] = await db
        .insert(menuItem)
        .values({ ...fields, sortOrder: await nextMenuItemSortOrder(fields.categoryId) })
        .returning(editedMenuItemColumns)
      return { ok: true, message: 'تمت إضافة الصنف.', menuItem: added }
    },

    /**
     * Replaces every field of a Menu Item. Changing its Category moves it to the end of the
     * new Category; otherwise it keeps its place.
     */
    async updateMenuItem(id: number, input: MenuItemInput): Promise<MenuEditResult<{ menuItem: EditedMenuItem }>> {
      const checked = checkMenuItem(input)
      if (!checked.ok) return checked
      const { fields } = checked
      const [current] = await db.select({ categoryId: menuItem.categoryId }).from(menuItem).where(eq(menuItem.id, id))
      if (!current) return refuse(MENU_ITEM_GONE)
      if (!(await categoryExists(fields.categoryId))) return refuse(CATEGORY_GONE)
      const moved = current.categoryId !== fields.categoryId
      const [updated] = await db
        .update(menuItem)
        .set(moved ? { ...fields, sortOrder: await nextMenuItemSortOrder(fields.categoryId) } : fields)
        .where(eq(menuItem.id, id))
        .returning(editedMenuItemColumns)
      if (!updated) return refuse(MENU_ITEM_GONE)
      return { ok: true, message: 'تم حفظ الصنف.', menuItem: updated }
    },

    /** Moves a Menu Item one place earlier or later within its Category. */
    async moveMenuItem(id: number, direction: MoveDirection): Promise<MenuEditResult> {
      const [current] = await db.select({ categoryId: menuItem.categoryId }).from(menuItem).where(eq(menuItem.id, id))
      if (!current) return refuse(MENU_ITEM_GONE)
      const rows = await db
        .select({ id: menuItem.id })
        .from(menuItem)
        .where(eq(menuItem.categoryId, current.categoryId))
        .orderBy(asc(menuItem.sortOrder), asc(menuItem.id))
      const reordered = moveOnePlace(rows.map((row) => row.id), id, direction)
      if (!reordered) return refuse(MENU_ITEM_GONE)
      await renumber(reordered, (rowId, sortOrder) =>
        db.update(menuItem).set({ sortOrder }).where(eq(menuItem.id, rowId)),
      )
      return { ok: true, message: 'تم تغيير ترتيب الأصناف.' }
    },

    /** The quick toggle: marks a Menu Item available or «غير متوفر». */
    async setMenuItemAvailability(id: number, available: boolean): Promise<MenuEditResult> {
      const updated = await db
        .update(menuItem)
        .set({ available: available === true })
        .where(eq(menuItem.id, id))
        .returning({ id: menuItem.id })
      if (updated.length === 0) return refuse(MENU_ITEM_GONE)
      return { ok: true, message: available ? 'الصنف متوفر الآن.' : 'الصنف غير متوفر الآن.' }
    },

    /** Deletes a Menu Item for good (the Dashboard asks the Owner to confirm first). */
    async deleteMenuItem(id: number): Promise<MenuEditResult> {
      const deleted = await db.delete(menuItem).where(eq(menuItem.id, id)).returning({ id: menuItem.id })
      if (deleted.length === 0) return refuse(MENU_ITEM_GONE)
      return { ok: true, message: 'تم حذف الصنف.' }
    },
  }
}
