import { createServerFn } from '@tanstack/react-start'
import type { MenuItemInput, MoveDirection } from './cafe'
import { requireOwner } from './owner-auth'

// Dashboard Menu editor. Every function is Owner-only; the Café module validates the fields.

const text = (value: unknown) => (typeof value === 'string' ? value : '')
const direction = (value: unknown): MoveDirection => (value === 'earlier' ? 'earlier' : 'later')

const menuItemInput = (data: Partial<MenuItemInput> | undefined): MenuItemInput => ({
  categoryId: Number(data?.categoryId),
  name: text(data?.name),
  price: typeof data?.price === 'number' ? data.price : text(data?.price),
  imageUrl: text(data?.imageUrl),
  description: text(data?.description),
  available: data?.available !== false,
})

/** The whole Menu (same shape as the public one), for the editor. */
export const getMenuForEditing = createServerFn({ method: 'GET' })
  .middleware([requireOwner])
  .handler(({ context }) => context.cafe.getPublicMenu())

export const addCategory = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: { name: string }) => ({ name: text(data?.name) }))
  .handler(({ data, context }) => context.cafe.addCategory(data))

export const renameCategory = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: { id: number; name: string }) => ({ id: Number(data?.id), name: text(data?.name) }))
  .handler(({ data, context }) => context.cafe.renameCategory(data.id, data))

export const moveCategory = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: { id: number; direction: MoveDirection }) => ({ id: Number(data?.id), direction: direction(data?.direction) }))
  .handler(({ data, context }) => context.cafe.moveCategory(data.id, data.direction))

export const deleteCategory = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: { id: number }) => ({ id: Number(data?.id) }))
  .handler(({ data, context }) => context.cafe.deleteCategory(data.id))

export const addMenuItem = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: MenuItemInput) => menuItemInput(data))
  .handler(({ data, context }) => context.cafe.addMenuItem(data))

export const updateMenuItem = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: MenuItemInput & { id: number }) => ({ id: Number(data?.id), item: menuItemInput(data) }))
  .handler(({ data, context }) => context.cafe.updateMenuItem(data.id, data.item))

export const moveMenuItem = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: { id: number; direction: MoveDirection }) => ({ id: Number(data?.id), direction: direction(data?.direction) }))
  .handler(({ data, context }) => context.cafe.moveMenuItem(data.id, data.direction))

export const setMenuItemAvailability = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: { id: number; available: boolean }) => ({ id: Number(data?.id), available: data?.available === true }))
  .handler(({ data, context }) => context.cafe.setMenuItemAvailability(data.id, data.available))

export const deleteMenuItem = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: { id: number }) => ({ id: Number(data?.id) }))
  .handler(({ data, context }) => context.cafe.deleteMenuItem(data.id))
