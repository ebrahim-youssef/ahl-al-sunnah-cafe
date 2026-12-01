import { Download, PlusSquare, Share, X } from 'lucide-react'
import { useState } from 'react'
import { usePWAInstall } from '../../hooks/usePWAInstall'

export function InstallPrompt() {
  const { canInstall, isInstalled, isIOS, install } = usePWAInstall()
  const [dismissed, setDismissed] = useState(false)
  const [showIOS, setShowIOS] = useState(false)

  if (isInstalled || dismissed) return null
  if (!canInstall && !isIOS) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] px-4 pb-4 sm:bottom-4 sm:left-auto sm:right-4 sm:w-[22rem] sm:px-0">
      <div className="surface-card rounded-2xl p-4 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold">
            <Download size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-text">ثبّت التطبيق</p>
            <p className="mt-1 text-sm leading-6 text-text-muted">
              أضف كافيه أهل السنة إلى هاتفك للوصول السريع وتجربة أفضل.
            </p>
          </div>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={() => setDismissed(true)}
            className="rounded-md p-1 text-text-muted transition hover:text-text"
          >
            <X size={18} />
          </button>
        </div>

        {canInstall ? (
          <button
            type="button"
            onClick={() => void install()}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-bold text-[#1a120d] transition hover:bg-gold-light"
          >
            <Download size={16} />
            تثبيت التطبيق
          </button>
        ) : isIOS ? (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowIOS((v) => !v)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm font-bold text-gold transition hover:bg-gold/15"
            >
              <PlusSquare size={16} />
              كيفية التثبيت على iPhone
            </button>
            {showIOS && (
              <div className="mt-3 rounded-xl border border-border/50 bg-bg/40 p-3 text-sm leading-7 text-text-muted">
                <p className="flex items-center gap-2">
                  <Share size={15} className="text-gold" />
                  اضغط على زر المشاركة في Safari.
                </p>
                <p className="mt-1 flex items-center gap-2">
                  <PlusSquare size={15} className="text-gold" />
                  ثم اختر &quot;إضافة إلى الشاشة الرئيسية&quot;.
                </p>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
