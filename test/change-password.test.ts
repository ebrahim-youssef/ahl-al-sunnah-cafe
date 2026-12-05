import { env } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'
import { createTestCafe, days } from './support/test-cafe'

const SETUP_CODE = 'test-setup-code'
const owner = { email: 'owner@example.com', password: 'correct horse battery' }
const NEW_PASSWORD = 'a brand new password'

async function signedInOwner() {
  const { cafe, clock } = createTestCafe({ now: '2026-03-01T12:00:00Z' })
  await cafe.performOwnerSetup({ setupCode: SETUP_CODE, ...owner })
  const signIn = async () => {
    const result = await cafe.signIn(owner)
    if (!result.ok) throw new Error(result.message)
    return result.session
  }
  return { cafe, clock, session: await signIn(), signIn }
}

describe('Change Password', () => {
  it('with the current password replaces it: the new one signs in, the old one no longer does', async () => {
    const { cafe, session } = await signedInOwner()

    const result = await cafe.changePassword(session.token, { currentPassword: owner.password, newPassword: NEW_PASSWORD })

    expect(result).toEqual({ ok: true })
    expect((await cafe.signIn({ email: owner.email, password: NEW_PASSWORD })).ok).toBe(true)
    expect(await cafe.signIn(owner)).toEqual({ ok: false, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' })
  })

  it('is refused with a wrong current password, and the password stays unchanged', async () => {
    const { cafe, session } = await signedInOwner()

    const result = await cafe.changePassword(session.token, { currentPassword: 'not my password', newPassword: NEW_PASSWORD })

    expect(result).toEqual({ ok: false, message: 'كلمة المرور الحالية غير صحيحة' })
    expect((await cafe.signIn(owner)).ok).toBe(true)
    expect((await cafe.signIn({ email: owner.email, password: NEW_PASSWORD })).ok).toBe(false)
  })
  it('signs out every other device, while this device stays signed in', async () => {
    const { cafe, session, signIn } = await signedInOwner()
    const phone = await signIn()
    const laptop = await signIn()

    await cafe.changePassword(session.token, { currentPassword: owner.password, newPassword: NEW_PASSWORD })

    expect(await cafe.resolveSession(session.token)).toEqual({ email: owner.email })
    expect(await cafe.resolveSession(phone.token)).toBeNull()
    expect(await cafe.resolveSession(laptop.token)).toBeNull()
  })
  it('refuses a new password shorter than 8 characters and keeps every session', async () => {
    const { cafe, session, signIn } = await signedInOwner()
    const phone = await signIn()

    const result = await cafe.changePassword(session.token, { currentPassword: owner.password, newPassword: '1234567' })

    expect(result).toEqual({ ok: false, message: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' })
    expect((await cafe.signIn(owner)).ok).toBe(true)
    expect(await cafe.resolveSession(phone.token)).toEqual({ email: owner.email })
  })
  it('is refused without a signed-in session, even with the right password, and signs nobody out', async () => {
    const { cafe, clock, session } = await signedInOwner()
    const change = { currentPassword: owner.password, newPassword: NEW_PASSWORD }
    const notSignedIn = { ok: false, message: 'انتهت الجلسة، يرجى تسجيل الدخول من جديد' }

    expect(await cafe.changePassword('', change)).toEqual(notSignedIn)
    expect(await cafe.changePassword('not-a-real-token', change)).toEqual(notSignedIn)
    expect(await cafe.resolveSession(session.token)).toEqual({ email: owner.email })

    clock.advance(days(30))
    expect(await cafe.changePassword(session.token, change)).toEqual(notSignedIn)
    expect((await cafe.signIn(owner)).ok).toBe(true)
  })
})

describe('Password recovery command', () => {
  /** The SQL of the recovery command documented in README.md; keep the two identical. */
  const RECOVERY_SQL = 'DELETE FROM owner_session; DELETE FROM owner;'

  it('reopens Owner Setup, which still needs the Setup Code, and no old session survives', async () => {
    const { cafe, session } = await signedInOwner()

    await env.DB.exec(RECOVERY_SQL)

    expect(await cafe.isOwnerSetupOpen()).toBe(true)
    expect(await cafe.resolveSession(session.token)).toBeNull()
    expect((await cafe.performOwnerSetup({ setupCode: 'wrong-code', email: owner.email, password: NEW_PASSWORD })).ok).toBe(false)
    expect(await cafe.performOwnerSetup({ setupCode: SETUP_CODE, email: owner.email, password: NEW_PASSWORD })).toEqual({ ok: true })
    expect(await cafe.resolveSession(session.token)).toBeNull()
    expect((await cafe.signIn({ email: owner.email, password: NEW_PASSWORD })).ok).toBe(true)
  })
})
