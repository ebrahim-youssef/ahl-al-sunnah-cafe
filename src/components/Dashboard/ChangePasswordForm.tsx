import { useServerFn } from '@tanstack/react-start'
import { type FormEvent, useState } from 'react'
import { changePassword } from '../../server/owner-password.functions'
import { AuthField } from './AuthCard'

type Status = { kind: 'idle' } | { kind: 'error'; message: string } | { kind: 'done' }

/** Change Password: needs the current password; signs out every other device. */
export function ChangePasswordForm() {
  const changePasswordFn = useServerFn(changePassword)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const newPassword = String(form.get('newPassword') ?? '')
    if (newPassword !== String(form.get('confirmPassword') ?? '')) {
      setStatus({ kind: 'error', message: 'كلمتا المرور الجديدتان غير متطابقتين' })
      return
    }
    setStatus({ kind: 'idle' })
    setSubmitting(true)
    try {
      const result = await changePasswordFn({
        data: { currentPassword: String(form.get('currentPassword') ?? ''), newPassword },
      })
      if (!result.ok) {
        setStatus({ kind: 'error', message: result.message })
        return
      }
      formElement.reset()
      setStatus({ kind: 'done' })
    } catch {
      setStatus({ kind: 'error', message: 'حدث خطأ، حاول مرة أخرى' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-sm flex-col gap-4">
      <AuthField label="كلمة المرور الحالية" name="currentPassword" type="password" autoComplete="current-password" />
      <AuthField label="كلمة المرور الجديدة" name="newPassword" type="password" autoComplete="new-password" />
      <AuthField label="تأكيد كلمة المرور الجديدة" name="confirmPassword" type="password" autoComplete="new-password" />
      {status.kind === 'error' && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {status.message}
        </p>
      )}
      {status.kind === 'done' && (
        <p role="status" className="rounded-xl border border-gold/40 bg-gold/10 px-3 py-2 text-sm text-gold">
          تم تغيير كلمة المرور، وتم تسجيل الخروج من كل الأجهزة الأخرى.
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="self-start rounded-xl bg-gold px-5 py-2.5 font-bold text-bg transition-colors hover:bg-gold-light disabled:opacity-60"
      >
        {submitting ? 'جارٍ الحفظ…' : 'تغيير كلمة المرور'}
      </button>
    </form>
  )
}
