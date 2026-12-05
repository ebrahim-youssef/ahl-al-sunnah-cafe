import { and, eq, gt, ne } from 'drizzle-orm'
import { OWNER_ID, owner, ownerSession } from '../schema'
import type { CafeContext } from './context'
import { MIN_PASSWORD_LENGTH, PASSWORD_TOO_SHORT } from './owner'
import { hashPassword, randomHex, secretsMatch, sha256Hex } from './owner-crypto'

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

export type ChangePasswordResult = { ok: true } | { ok: false; message: string }

const NOT_SIGNED_IN = 'انتهت الجلسة، يرجى تسجيل الدخول من جديد'
const WRONG_CURRENT_PASSWORD = 'كلمة المرور الحالية غير صحيحة'

export function ownerPasswordOperations({ db, clock }: CafeContext) {
  return {
    /**
     * Change Password for the Owner signed in on this device with `sessionToken`.
     * Every other session ends; this one stays signed in.
     */
    async changePassword(sessionToken: string, input: ChangePasswordInput): Promise<ChangePasswordResult> {
      const currentTokenHash = await sha256Hex(sessionToken)
      const [row] = await db
        .select({ salt: owner.salt, passwordHash: owner.passwordHash })
        .from(ownerSession)
        .innerJoin(owner, eq(owner.id, ownerSession.ownerId))
        .where(and(eq(ownerSession.tokenHash, currentTokenHash), gt(ownerSession.expiresAt, clock())))
      if (!sessionToken || !row) return { ok: false, message: NOT_SIGNED_IN }
      if (!(await secretsMatch(await hashPassword(input.currentPassword, row.salt), row.passwordHash))) {
        return { ok: false, message: WRONG_CURRENT_PASSWORD }
      }
      if (input.newPassword.length < MIN_PASSWORD_LENGTH) return { ok: false, message: PASSWORD_TOO_SHORT }
      const salt = randomHex(16)
      const passwordHash = await hashPassword(input.newPassword, salt)
      // The new password and signing out every other device land together.
      await db.batch([
        db.update(owner).set({ passwordHash, salt, passwordChangedAt: clock() }).where(eq(owner.id, OWNER_ID)),
        db.delete(ownerSession).where(ne(ownerSession.tokenHash, currentTokenHash)),
      ])
      return { ok: true }
    },
  }
}
