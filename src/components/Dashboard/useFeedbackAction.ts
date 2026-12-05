import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'

type ActionResult = { ok: true } | { ok: false; message: string }

/**
 * Runs a Dashboard action, then reloads the page's data. Holds the pending state and the
 * Arabic error to show. Reuse it for any Feedback action (e.g. featuring in Manual mode).
 */
export function useFeedbackAction() {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const run = async (action: () => Promise<ActionResult>) => {
    setPending(true)
    setError('')
    try {
      const result = await action()
      if (!result.ok) setError(result.message)
      await router.invalidate()
    } catch {
      setError('تعذر تنفيذ العملية. يرجى المحاولة مرة أخرى.')
    } finally {
      setPending(false)
    }
  }
  return { pending, error, run }
}
