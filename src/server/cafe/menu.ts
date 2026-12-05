import { asc } from 'drizzle-orm'
import { category, menuItem } from '../schema'
import type { CafeContext } from './context'

export interface PublicMenuItem {
  id: number
  name: string
  /** Whole Egyptian pounds; 0 means «السعر عند الطلب». */
  price: number
  imageUrl: string
  description: string
  available: boolean
}

export interface PublicCategory {
  id: number
  name: string
  menuItems: PublicMenuItem[]
}

export type PublicMenu = PublicCategory[]

export function menuOperations({ db }: CafeContext) {
  return {
    /** Every Category in stored order, each with its Menu Items (available or not) in stored order. */
    async getPublicMenu(): Promise<PublicMenu> {
      const [categories, items] = await db.batch([
        db.select({ id: category.id, name: category.name }).from(category).orderBy(asc(category.sortOrder), asc(category.id)),
        db.select().from(menuItem).orderBy(asc(menuItem.sortOrder), asc(menuItem.id)),
      ])
      return categories.map((c) => ({
        ...c,
        menuItems: items
          .filter((item) => item.categoryId === c.id)
          .map(({ id, name, price, imageUrl, description, available }) => ({ id, name, price, imageUrl, description, available })),
      }))
    },
  }
}
