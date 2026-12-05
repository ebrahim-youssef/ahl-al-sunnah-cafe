import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { NotifyContext, type MenuActionResult, type Notify } from './useMenuAction'

/** Shows the latest result as a toast above the bottom nav, where a phone user can see it. */
export function MenuNotifications({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(MenuActionResult & { key: number }) | null>(null)
  const notify = useCallback<Notify>((result) => setToast({ ...result, key: Date.now() }), [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), toast.ok ? 2500 : 6000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center lg:bottom-6">
        {toast && (
          <p
            key={toast.key}
            role={toast.ok ? 'status' : 'alert'}
            className={`pointer-events-auto max-w-md rounded-xl border px-4 py-3 text-sm font-semibold shadow-[0_12px_32px_rgba(0,0,0,0.45)] ${
              toast.ok ? 'border-gold/40 bg-card text-text' : 'border-red-400/50 bg-[#3a1a17] text-red-100'
            }`}
          >
            {toast.message}
          </p>
        )}
      </div>
    </NotifyContext.Provider>
  )
}
