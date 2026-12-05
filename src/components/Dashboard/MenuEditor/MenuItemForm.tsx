import { useServerFn } from '@tanstack/react-start'
import { useState, type FormEvent } from 'react'
import type { PublicCategory, PublicMenuItem } from '../../../server/cafe'
import { addMenuItem, updateMenuItem } from '../../../server/menu.functions'
import { FieldError, inputClass, PrimaryButton, SecondaryButton } from './controls'
import { useMenuAction } from './useMenuAction'

/** Adds a Menu Item to `categoryId`, or edits `menuItem` (including moving it to another Category). */
export function MenuItemForm({
  categories,
  categoryId,
  menuItem,
  onClose,
}: {
  categories: Pick<PublicCategory, 'id' | 'name'>[]
  categoryId: number
  menuItem?: PublicMenuItem
  onClose: () => void
}) {
  const add = useServerFn(addMenuItem)
  const update = useServerFn(updateMenuItem)
  const { pending, run } = useMenuAction()
  const [error, setError] = useState('')
  const [imageUrl, setImageUrl] = useState(menuItem?.imageUrl ?? '')
  const idPrefix = menuItem ? `item-${menuItem.id}` : `new-item-${categoryId}`

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const fields = {
      categoryId: Number(form.get('categoryId')),
      name: String(form.get('name') ?? ''),
      price: String(form.get('price') ?? ''),
      imageUrl: String(form.get('imageUrl') ?? ''),
      description: String(form.get('description') ?? ''),
      available: form.get('available') === 'on',
    }
    setError('')
    void run(() => (menuItem ? update({ data: { ...fields, id: menuItem.id } }) : add({ data: fields })), {
      onDone: onClose,
      onRefused: setError,
    })
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border border-gold/30 bg-bg-secondary/60 p-4"
      aria-label={menuItem ? `تعديل ${menuItem.name}` : 'صنف جديد'}
    >
      <h3 className="font-bold text-gold">{menuItem ? 'تعديل الصنف' : 'صنف جديد'}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-text" htmlFor={`${idPrefix}-name`}>
          اسم الصنف
          <input id={`${idPrefix}-name`} name="name" defaultValue={menuItem?.name} className={inputClass} autoComplete="off" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-text" htmlFor={`${idPrefix}-price`}>
          السعر (جنيه)
          <input
            id={`${idPrefix}-price`}
            name="price"
            inputMode="numeric"
            dir="ltr"
            defaultValue={menuItem?.price ?? ''}
            className={inputClass}
            autoComplete="off"
          />
          <span className="text-xs font-normal text-text-muted">رقم صحيح. 0 يظهر «السعر عند الطلب».</span>
        </label>
      </div>
      <div className="flex gap-3">
        <label className="flex flex-1 flex-col gap-1.5 text-sm font-semibold text-text" htmlFor={`${idPrefix}-image`}>
          رابط الصورة
          <input
            id={`${idPrefix}-image`}
            name="imageUrl"
            inputMode="url"
            dir="ltr"
            placeholder="https://..."
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            className={inputClass}
            autoComplete="off"
          />
        </label>
        <ImagePreview src={imageUrl} />
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-text" htmlFor={`${idPrefix}-description`}>
        الوصف (اختياري)
        <textarea
          id={`${idPrefix}-description`}
          name="description"
          rows={2}
          defaultValue={menuItem?.description}
          className={`${inputClass} resize-y`}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-text" htmlFor={`${idPrefix}-category`}>
          القسم
          <select id={`${idPrefix}-category`} name="categoryId" defaultValue={categoryId} className={inputClass}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-3 self-end text-sm font-semibold text-text">
          <input
            type="checkbox"
            name="available"
            defaultChecked={menuItem?.available ?? true}
            className="h-5 w-5 accent-[var(--color-gold)]"
          />
          متوفر الآن
        </label>
      </div>
      <FieldError message={error} />
      <div className="flex flex-wrap gap-2">
        <PrimaryButton type="submit" disabled={pending}>
          {pending ? 'جارٍ الحفظ…' : menuItem ? 'حفظ التعديلات' : 'إضافة الصنف'}
        </PrimaryButton>
        <SecondaryButton onClick={onClose} disabled={pending}>
          إلغاء
        </SecondaryButton>
      </div>
    </form>
  )
}

function ImagePreview({ src }: { src: string }) {
  const [failed, setFailed] = useState<string | null>(null)
  const show = /^(https?:\/\/|\/[^/\\])/.test(src.trim()) && failed !== src
  return (
    <div className="mt-6 h-[46px] w-[46px] shrink-0 overflow-hidden rounded-lg border border-border/70 bg-bg-secondary">
      {show && <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFailed(src)} />}
    </div>
  )
}
