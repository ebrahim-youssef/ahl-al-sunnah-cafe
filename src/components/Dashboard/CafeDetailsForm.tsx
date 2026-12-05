import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { Save } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { CafeDetails } from '../../server/cafe'
import { updateCafeDetails } from '../../server/cafe-details.functions'

type Field = keyof CafeDetails

interface FieldSpec {
  name: Field
  label: string
  hint?: string
  placeholder?: string
  /** Links and phone numbers read left to right. */
  ltr?: boolean
  multiline?: boolean
  required?: boolean
  type?: 'text' | 'tel' | 'url'
}

const groups: { title: string; fields: FieldSpec[] }[] = [
  {
    title: 'الهوية',
    fields: [
      { name: 'name', label: 'اسم الكافيه', required: true, hint: 'يظهر في أعلى الموقع وفي التذييل.' },
      { name: 'tagline', label: 'الشعار', hint: 'جملة قصيرة تظهر في التذييل.' },
    ],
  },
  {
    title: 'الواجهة الرئيسية',
    fields: [
      { name: 'heroTitle', label: 'عنوان الواجهة', required: true },
      { name: 'heroSubtitle', label: 'وصف الواجهة', multiline: true },
    ],
  },
  {
    title: 'التواصل',
    fields: [
      { name: 'address', label: 'العنوان' },
      { name: 'phone', label: 'رقم الهاتف', type: 'tel', ltr: true, placeholder: '0100 123 4567' },
      { name: 'workingHours', label: 'مواعيد العمل', placeholder: 'يوميًا من 8 صباحًا حتى 12 منتصف الليل' },
    ],
  },
  {
    title: 'الروابط',
    fields: [
      { name: 'whatsapp', label: 'رابط واتساب', type: 'url', ltr: true, placeholder: 'https://wa.me/201001234567' },
      { name: 'facebook', label: 'رابط فيسبوك', type: 'url', ltr: true, placeholder: 'https://www.facebook.com/…' },
      { name: 'instagram', label: 'رابط إنستجرام', type: 'url', ltr: true, placeholder: 'https://www.instagram.com/…' },
    ],
  },
]

/** The Owner's editor for every Café Details field. The server validates; this only shows its answer. */
export function CafeDetailsForm({ cafeDetails }: { cafeDetails: CafeDetails }) {
  const router = useRouter()
  const save = useServerFn(updateCafeDetails)
  const [values, setValues] = useState(cafeDetails)
  const [status, setStatus] = useState<{ ok: boolean; message: string; field?: Field } | null>(null)
  const [saving, setSaving] = useState(false)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus(null)
    setSaving(true)
    try {
      const result = await save({ data: values })
      setStatus(result)
      if (result.ok) {
        setValues(result.cafeDetails)
        await router.invalidate()
      } else {
        document.getElementById(`cafe-${result.field}`)?.focus()
      }
    } catch {
      setStatus({ ok: false, message: 'حدث خطأ، حاول مرة أخرى' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {groups.map((group) => (
        <fieldset key={group.title} className="rounded-2xl border border-border/70 bg-card/40 p-5">
          <legend className="px-2 text-lg font-bold text-text">{group.title}</legend>
          <div className="grid gap-4 md:grid-cols-2">
            {group.fields.map((spec) => (
              <FieldInput
                key={spec.name}
                spec={spec}
                value={values[spec.name]}
                invalid={status?.ok === false && status.field === spec.name}
                onChange={(value) => setValues((current) => ({ ...current, [spec.name]: value }))}
              />
            ))}
          </div>
        </fieldset>
      ))}

      <div className="sticky bottom-24 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-border/70 bg-bg-secondary/95 p-3 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur lg:bottom-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3 font-bold text-bg transition-colors hover:bg-gold-light disabled:opacity-60"
        >
          <Save size={18} strokeWidth={2} />
          {saving ? 'جارٍ الحفظ…' : 'حفظ التغييرات'}
        </button>
        {status && (
          <p
            role={status.ok ? 'status' : 'alert'}
            className={
              status.ok
                ? 'rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200'
                : 'rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200'
            }
          >
            {status.message}
          </p>
        )}
      </div>
    </form>
  )
}

function FieldInput({
  spec,
  value,
  invalid,
  onChange,
}: {
  spec: FieldSpec
  value: string
  invalid: boolean
  onChange: (value: string) => void
}) {
  const id = `cafe-${spec.name}`
  const className = `rounded-xl border bg-bg-secondary px-3 py-2.5 text-base font-normal text-text outline-none focus:border-gold ${
    invalid ? 'border-red-400' : 'border-border'
  }`
  const common = {
    id,
    name: spec.name,
    value,
    placeholder: spec.placeholder,
    dir: spec.ltr ? 'ltr' : undefined,
    'aria-invalid': invalid || undefined,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
    className,
  }

  return (
    <label htmlFor={id} className={`flex flex-col gap-1.5 text-sm font-semibold text-text ${spec.multiline ? 'md:col-span-2' : ''}`}>
      <span>
        {spec.label}
        {spec.required && <span className="text-gold"> *</span>}
      </span>
      {spec.multiline ? <textarea rows={3} {...common} /> : <input type={spec.type ?? 'text'} {...common} />}
      {spec.hint && <span className="text-xs font-normal text-text-muted">{spec.hint}</span>}
    </label>
  )
}
