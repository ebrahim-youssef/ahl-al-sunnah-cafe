import { createServerFn } from '@tanstack/react-start'
import { readSessionToken, requireOwner } from './owner-auth'

const text = (value: unknown) => (typeof value === 'string' ? value : '')

/** Change Password from Settings: this device stays signed in, every other device is signed out. */
export const changePassword = createServerFn({ method: 'POST' })
  .middleware([requireOwner])
  .validator((data: { currentPassword: string; newPassword: string }) => ({
    currentPassword: text(data?.currentPassword),
    newPassword: text(data?.newPassword),
  }))
  .handler(({ data, context }) => context.cafe.changePassword(readSessionToken(), data))
