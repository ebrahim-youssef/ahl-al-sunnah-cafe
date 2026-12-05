import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { signOut } from '../../server/owner.functions'

/** Sign Out: ends this device's session and returns to the sign-in page. */
export function SignOutButton() {
  const router = useRouter()
  const signOutFn = useServerFn(signOut)
  const [pending, setPending] = useState(false)

  const onClick = async () => {
    setPending(true)
    try {
      await signOutFn()
      await router.navigate({ to: '/admin/sign-in' })
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/60 px-4 py-2.5 font-semibold text-text transition-colors hover:border-gold hover:text-gold disabled:opacity-60"
    >
      <LogOut size={18} strokeWidth={1.8} />
      تسجيل الخروج
    </button>
  )
}
