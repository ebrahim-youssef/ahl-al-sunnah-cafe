import { AlertCircle, CheckCircle2, Loader2, MessageSquareHeart, Send, Star } from 'lucide-react'
import { useServerFn } from '@tanstack/react-start'
import { useEffect, useState, type FormEvent } from 'react'
import type { FeedbackType } from '../../server/cafe'
import { sendFeedback } from '../../server/feedback.functions'

const feedbackTypes: { value: FeedbackType; label: string }[] = [
  { value: 'suggestion', label: 'اقتراح' },
  { value: 'complaint', label: 'شكوى' },
  { value: 'general', label: 'رأي عام' },
]

export function FeedbackForm() {
  const [type, setType] = useState<FeedbackType>('suggestion')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [message, setMessage] = useState('')
  const [publishingConsent, setPublishingConsent] = useState(false)
  const submitFeedback = useServerFn(sendFeedback)
  const isGeneral = type === 'general'
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  // The Workers runtime has a `navigator` without `onLine`, so check for a browser window instead.
  const [online, setOnline] = useState(typeof window === 'undefined' ? true : navigator.onLine)

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  // Validation runs on the server (Café module), which answers with the Arabic message to show.
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus(null)
    if (!online) {
      setStatus({ ok: false, text: 'لا يوجد اتصال بالإنترنت حاليًا. تم الاحتفاظ برسالتك، يرجى المحاولة بعد عودة الاتصال.' })
      return
    }
    setSubmitting(true)
    try {
      const res = await submitFeedback({
        data: {
          type,
          name,
          phone,
          rating: rating || null,
          message,
          publishingConsent: isGeneral && publishingConsent,
        },
      })
      if (res.ok) {
        setStatus({ ok: true, text: res.message })
        setMessage('')
        setName('')
        setPhone('')
        setRating(0)
        setPublishingConsent(false)
        setType('suggestion')
      } else {
        setStatus({ ok: false, text: res.message })
      }
    } catch {
      setStatus({ ok: false, text: 'تعذر إرسال الرسالة بسبب مشكلة في الاتصال. تم الاحتفاظ برسالتك، يرجى المحاولة مرة أخرى.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="surface-card rounded-2xl p-5 sm:p-6 md:p-7">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
          <MessageSquareHeart size={20} />
        </div>
        <div>
          <p className="font-bold text-text">شاركنا رأيك</p>
          <p className="text-sm text-text-muted">رسالتك تصل إلى إدارة الكافيه مباشرة.</p>
        </div>
      </div>

      {!online && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>أنت غير متصل بالإنترنت. يمكنك كتابة الرسالة الآن، وسيتم الإرسال بعد عودة الاتصال.</span>
        </div>
      )}

      <div className="space-y-5">
        <fieldset>
          <legend className="mb-2 block text-sm font-semibold text-text">نوع الرسالة</legend>
          <div className="grid grid-cols-3 gap-2">
            {feedbackTypes.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setType(opt.value)}
                className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  type === opt.value
                    ? 'border-gold bg-gold/15 text-gold'
                    : 'border-border/60 bg-bg/20 text-text-muted hover:border-gold/35 hover:text-text'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-text">الاسم <span className="font-normal text-text-muted">(اختياري)</span></span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className="w-full rounded-xl border border-border/60 bg-bg/30 px-4 py-3 text-text placeholder:text-text-muted/50 focus:border-gold/60 focus:outline-none"
              placeholder="اسمك"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-text">رقم الهاتف <span className="font-normal text-text-muted">(اختياري)</span></span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              inputMode="tel"
              className="w-full rounded-xl border border-border/60 bg-bg/30 px-4 py-3 text-text placeholder:text-text-muted/50 focus:border-gold/60 focus:outline-none"
              placeholder="01xxxxxxxxx"
            />
          </label>
        </div>

        <div>
          <span className="mb-2 block text-sm font-semibold text-text">
            تقييم التجربة {!isGeneral && <span className="font-normal text-text-muted">(اختياري)</span>}
          </span>
          <div className="flex items-center gap-1" role="radiogroup" aria-label="التقييم من 1 إلى 5 نجوم">
            {[1, 2, 3, 4, 5].map((n) => {
              const active = n <= (hoverRating || rating)
              return (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} نجوم`}
                  onClick={() => setRating(n)}
                  onMouseEnter={() => setHoverRating(n)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="rounded-md p-1 transition hover:scale-105"
                >
                  <Star
                    size={28}
                    className={active ? 'fill-gold text-gold' : 'text-border'}
                    strokeWidth={1.5}
                  />
                </button>
              )
            })}
            {rating > 0 && <span className="mr-2 text-sm text-text-muted">{rating}/5</span>}
          </div>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-text">رسالتك</span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            className="w-full resize-y rounded-xl border border-border/60 bg-bg/30 px-4 py-3 text-text placeholder:text-text-muted/50 focus:border-gold/60 focus:outline-none"
            placeholder="اكتب اقتراحك أو شكواك أو رأيك هنا..."
          />
        </label>

        {isGeneral && (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border/60 bg-bg/20 px-4 py-3">
            <input
              type="checkbox"
              checked={publishingConsent}
              onChange={(e) => setPublishingConsent(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-gold)]"
            />
            <span className="text-sm leading-7 text-text-muted">
              أوافق على نشر رأيي على الموقع (يظهر اسمي الأول فقط، ولا يُنشر رقم هاتفي أبدًا).
            </span>
          </label>
        )}

        {status && (
          <div
            className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${
              status.ok
                ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border border-red-400/30 bg-red-400/10 text-red-200'
            }`}
            role="status"
          >
            {status.ok ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <AlertCircle size={16} className="mt-0.5 shrink-0" />}
            <span>{status.text}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3.5 text-sm font-bold text-[#1a120d] transition hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          {submitting ? 'جارٍ الإرسال...' : 'إرسال الرسالة'}
        </button>
      </div>
    </form>
  )
}
