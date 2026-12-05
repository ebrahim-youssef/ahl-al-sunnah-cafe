import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import { AuthCard, AuthField } from '../../components/Dashboard/AuthCard'
import { getDashboardGate, performOwnerSetup } from '../../server/owner.functions'

export const Route = createFileRoute('/admin/setup')({
  head: () => ({ meta: [{ title: 'إعداد حساب المالك' }, { name: 'robots', content: 'noindex' }] }),
  beforeLoad: async () => {
    const gate = await getDashboardGate()
    if (!gate.setupOpen) throw redirect({ to: '/admin' })
  },
  component: OwnerSetupPage,
})

function OwnerSetupPage() {
  const router = useRouter()
  const setup = useServerFn(performOwnerSetup)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (form: FormData) => {
    setError('')
    if (form.get('password') !== form.get('confirmPassword')) {
      setError('كلمتا المرور غير متطابقتين')
      return
    }
    setSubmitting(true)
    try {
      const result = await setup({
        data: {
          setupCode: String(form.get('setupCode') ?? ''),
          email: String(form.get('email') ?? ''),
          password: String(form.get('password') ?? ''),
        },
      })
      if (!result.ok) {
        setError(result.message)
        return
      }
      await router.navigate({ to: '/admin' })
    } catch {
      setError('حدث خطأ، حاول مرة أخرى')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="إعداد حساب المالك"
      description="أدخل رمز الإعداد، ثم اختر البريد الإلكتروني وكلمة المرور لحسابك."
      error={error}
      submitting={submitting}
      submitLabel="إنشاء الحساب"
      onSubmit={onSubmit}
    >
      <AuthField label="رمز الإعداد" name="setupCode" type="password" autoComplete="off" />
      <AuthField label="البريد الإلكتروني" name="email" type="email" autoComplete="email" />
      <AuthField label="كلمة المرور" name="password" type="password" autoComplete="new-password" />
      <AuthField label="تأكيد كلمة المرور" name="confirmPassword" type="password" autoComplete="new-password" />
    </AuthCard>
  )
}
