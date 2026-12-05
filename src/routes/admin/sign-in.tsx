import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import { AuthCard, AuthField } from '../../components/Dashboard/AuthCard'
import { getDashboardGate, signIn } from '../../server/owner.functions'

export const Route = createFileRoute('/admin/sign-in')({
  head: () => ({ meta: [{ title: 'تسجيل الدخول' }, { name: 'robots', content: 'noindex' }] }),
  beforeLoad: async () => {
    const gate = await getDashboardGate()
    if (gate.setupOpen) throw redirect({ to: '/admin/setup' })
    if (gate.owner) throw redirect({ to: '/admin' })
  },
  component: SignInPage,
})

function SignInPage() {
  const router = useRouter()
  const signInFn = useServerFn(signIn)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (form: FormData) => {
    setError('')
    setSubmitting(true)
    try {
      const result = await signInFn({
        data: { email: String(form.get('email') ?? ''), password: String(form.get('password') ?? '') },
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
    <AuthCard title="تسجيل الدخول" error={error} submitting={submitting} submitLabel="دخول" onSubmit={onSubmit}>
      <AuthField label="البريد الإلكتروني" name="email" type="email" autoComplete="email" />
      <AuthField label="كلمة المرور" name="password" type="password" autoComplete="current-password" />
    </AuthCard>
  )
}
