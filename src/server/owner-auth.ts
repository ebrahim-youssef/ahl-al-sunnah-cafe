import { redirect } from '@tanstack/react-router'
import { createMiddleware, createServerOnlyFn } from '@tanstack/react-start'
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'
import type { OwnerSession } from './cafe'
import { getCafe } from './runtime'

// Server-only adapter for the Owner's session cookie. Import it from `*.functions.ts` files only.

/** `__Host-` binds the cookie to this exact origin (requires Secure and Path=/, no Domain). */
const SESSION_COOKIE = '__Host-owner_session'

const cookieOptions = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' } as const

export const readSessionToken = createServerOnlyFn((): string => getCookie(SESSION_COOKIE) ?? '')

export const setSessionCookie = createServerOnlyFn((session: OwnerSession) => {
  setCookie(SESSION_COOKIE, session.token, { ...cookieOptions, expires: session.expiresAt })
})

export const clearSessionCookie = createServerOnlyFn(() => {
  deleteCookie(SESSION_COOKIE, cookieOptions)
})

/**
 * Server-function middleware that refuses anyone but the signed-in Owner.
 * Without a valid session it throws a redirect to the sign-in page (followed by the router
 * when called from a loader or `useServerFn`). With one, the handler gets
 * `context.owner` (who is signed in) and `context.cafe` (the Café module).
 *
 *   createServerFn({ method: 'POST' }).middleware([requireOwner]).handler(({ context }) => context.cafe.x())
 */
export const requireOwner = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const cafe = getCafe()
  const owner = await cafe.resolveSession(readSessionToken())
  if (!owner) throw redirect({ to: '/admin/sign-in' })
  return next({ context: { owner, cafe } })
})
