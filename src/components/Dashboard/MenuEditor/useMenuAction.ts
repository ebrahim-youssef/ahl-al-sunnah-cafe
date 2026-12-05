import { useRouter } from '@tanstack/react-router'
import { createContext, useContext, useState } from 'react'

/** What every Menu-editing server function returns: Arabic `message` either way. */
export interface MenuActionResult {
  ok: boolean
  message: string
}

const NETWORK_FAILURE = 'تعذر حفظ التغيير. تحقق من الاتصال وحاول مرة أخرى.'

export type Notify = (result: MenuActionResult) => void
/** Provided by <MenuNotifications>. */
export const NotifyContext = createContext<Notify>(() => {})

/**
 * Runs one Menu edit: while it runs `pending` is true; on success the page's data is reloaded
 * and the result is toasted. A refusal is toasted too, unless `onRefused` shows it in place
 * (forms show their own error next to the fields).
 */
export function useMenuAction() {
  const router = useRouter()
  const notify = useContext(NotifyContext)
  const [pending, setPending] = useState(false)

  const run = async (
    action: () => Promise<MenuActionResult>,
    options: { onDone?: () => void; onRefused?: (message: string) => void } = {},
  ) => {
    setPending(true)
    try {
      const result = await action()
      if (result.ok) {
        await router.invalidate()
        options.onDone?.()
        notify(result)
      } else if (options.onRefused) {
        options.onRefused(result.message)
      } else {
        notify(result)
      }
    } catch {
      if (options.onRefused) options.onRefused(NETWORK_FAILURE)
      else notify({ ok: false, message: NETWORK_FAILURE })
    } finally {
      setPending(false)
    }
  }

  return { pending, run }
}
