import { useServerFn } from '@tanstack/react-start'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { PublicCategory, PublicMenu, PublicMenuItem } from '../../../server/cafe'
import {
  addCategory,
  deleteCategory,
  deleteMenuItem,
  moveCategory,
  moveMenuItem,
  renameCategory,
  setMenuItemAvailability,
} from '../../../server/menu.functions'
import { ConfirmDelete, FieldError, IconButton, inputClass, MoveButtons, PrimaryButton, SecondaryButton } from './controls'
import { MenuItemForm } from './MenuItemForm'
import { MenuNotifications } from './MenuNotifications'
import { useMenuAction } from './useMenuAction'

type CategoryChoice = Pick<PublicCategory, 'id' | 'name'>

/** The Dashboard's Menu editor: Categories and their Menu Items, in the order the website shows them. */
export function MenuEditor({ menu }: { menu: PublicMenu }) {
  const categories = menu.map(({ id, name }) => ({ id, name }))
  return (
    <MenuNotifications>
      <p className="mb-5 text-sm text-text-muted">التغييرات تظهر في الموقع فورًا. الأقسام تظهر كتبويبات بنفس الترتيب هنا.</p>
      <AddCategoryForm />
      {menu.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-center text-text-muted">
          لا توجد أقسام بعد. أضف أول قسم للمنيو.
        </p>
      ) : (
        <ol className="flex flex-col gap-5">
          {menu.map((category, index) => (
            <li key={category.id}>
              <CategoryCard category={category} categories={categories} isFirst={index === 0} isLast={index === menu.length - 1} />
            </li>
          ))}
        </ol>
      )}
    </MenuNotifications>
  )
}

function AddCategoryForm() {
  const add = useServerFn(addCategory)
  const { pending, run } = useMenuAction()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    void run(() => add({ data: { name } }), { onDone: () => setName(''), onRefused: setError })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mb-6 flex flex-col gap-2 rounded-2xl border border-border/70 bg-card/40 p-4">
      <label htmlFor="new-category" className="text-sm font-semibold text-text">
        إضافة قسم جديد
      </label>
      <div className="flex gap-2">
        <input
          id="new-category"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="مثال: المخبوزات"
          className={inputClass}
          autoComplete="off"
        />
        <PrimaryButton type="submit" disabled={pending}>
          <Plus size={18} strokeWidth={2} />
          <span>إضافة</span>
        </PrimaryButton>
      </div>
      <FieldError message={error} />
    </form>
  )
}

function CategoryCard({
  category,
  categories,
  isFirst,
  isLast,
}: {
  category: PublicCategory
  categories: CategoryChoice[]
  isFirst: boolean
  isLast: boolean
}) {
  const move = useServerFn(moveCategory)
  const remove = useServerFn(deleteCategory)
  const { pending, run } = useMenuAction()
  const [mode, setMode] = useState<'view' | 'rename' | 'confirmDelete'>('view')
  const [adding, setAdding] = useState(false)

  return (
    <section aria-label={`قسم ${category.name}`} className="rounded-2xl border border-border/70 bg-card/40">
      <header className="flex flex-col gap-3 border-b border-border/60 p-4">
        {mode === 'rename' ? (
          <RenameCategoryForm category={category} onClose={() => setMode('view')} />
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="min-w-0 flex-1 text-lg font-extrabold text-text">
              {category.name}
              <span className="block text-xs font-medium text-text-muted">الأصناف: {category.menuItems.length}</span>
            </h2>
            <div className="flex gap-1.5">
              <MoveButtons
                what="القسم"
                isFirst={isFirst}
                isLast={isLast}
                disabled={pending}
                onMove={(direction) => void run(() => move({ data: { id: category.id, direction } }))}
              />
              <IconButton icon={Pencil} label="تغيير اسم القسم" disabled={pending} onClick={() => setMode('rename')} />
              <IconButton icon={Trash2} label="حذف القسم" tone="danger" disabled={pending} onClick={() => setMode('confirmDelete')} />
            </div>
          </div>
        )}
        {mode === 'confirmDelete' && (
          <ConfirmDelete
            question={`حذف قسم «${category.name}»؟`}
            pending={pending}
            onCancel={() => setMode('view')}
            // Closes either way: a refusal (the Category still has Menu Items) is toasted.
            onConfirm={() => void run(() => remove({ data: { id: category.id } })).then(() => setMode('view'))}
          />
        )}
      </header>

      <div className="flex flex-col gap-3 p-4">
        {category.menuItems.length === 0 && !adding && <p className="text-sm text-text-muted">لا توجد أصناف في هذا القسم.</p>}
        {category.menuItems.length > 0 && (
          <ol className="flex flex-col gap-3">
            {category.menuItems.map((menuItem, index) => (
              <li key={menuItem.id}>
                <MenuItemRow
                  menuItem={menuItem}
                  categoryId={category.id}
                  categories={categories}
                  isFirst={index === 0}
                  isLast={index === category.menuItems.length - 1}
                />
              </li>
            ))}
          </ol>
        )}
        {adding ? (
          <MenuItemForm categories={categories} categoryId={category.id} onClose={() => setAdding(false)} />
        ) : (
          <SecondaryButton onClick={() => setAdding(true)}>
            <Plus size={18} strokeWidth={2} />
            إضافة صنف إلى {category.name}
          </SecondaryButton>
        )}
      </div>
    </section>
  )
}

function RenameCategoryForm({ category, onClose }: { category: CategoryChoice; onClose: () => void }) {
  const rename = useServerFn(renameCategory)
  const { pending, run } = useMenuAction()
  const [name, setName] = useState(category.name)
  const [error, setError] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    void run(() => rename({ data: { id: category.id, name } }), { onDone: onClose, onRefused: setError })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor={`rename-${category.id}`} className="text-sm font-semibold text-text">
        اسم القسم
      </label>
      <div className="flex gap-1.5">
        <input
          id={`rename-${category.id}`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
          autoComplete="off"
          autoFocus
        />
        <IconButton icon={Check} label="حفظ الاسم" type="submit" disabled={pending} />
        <IconButton icon={X} label="إلغاء" disabled={pending} onClick={onClose} />
      </div>
      <FieldError message={error} />
    </form>
  )
}

function MenuItemRow({
  menuItem,
  categoryId,
  categories,
  isFirst,
  isLast,
}: {
  menuItem: PublicMenuItem
  categoryId: number
  categories: CategoryChoice[]
  isFirst: boolean
  isLast: boolean
}) {
  const move = useServerFn(moveMenuItem)
  const remove = useServerFn(deleteMenuItem)
  const setAvailability = useServerFn(setMenuItemAvailability)
  const { pending, run } = useMenuAction()
  const [mode, setMode] = useState<'view' | 'edit' | 'confirmDelete'>('view')

  if (mode === 'edit') {
    return <MenuItemForm categories={categories} categoryId={categoryId} menuItem={menuItem} onClose={() => setMode('view')} />
  }

  return (
    <article
      aria-label={menuItem.name}
      className={`flex flex-col gap-3 rounded-xl border border-border/60 bg-bg-secondary/50 p-3 sm:flex-row sm:flex-wrap sm:items-center ${menuItem.available ? '' : 'opacity-80'}`}
    >
      <div className="flex min-w-0 items-center gap-3 sm:flex-1">
        <Thumbnail src={menuItem.imageUrl} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold text-text">{menuItem.name}</h3>
          <p className="text-sm text-gold">{menuItem.price > 0 ? `${menuItem.price} جنيه` : 'السعر عند الطلب'}</p>
        </div>
        <IconButton icon={Pencil} label={`تعديل ${menuItem.name}`} disabled={pending} onClick={() => setMode('edit')} />
        <IconButton icon={Trash2} label={`حذف ${menuItem.name}`} tone="danger" disabled={pending} onClick={() => setMode('confirmDelete')} />
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          role="switch"
          aria-checked={menuItem.available}
          aria-label={`${menuItem.name}: متوفر`}
          disabled={pending}
          onClick={() => void run(() => setAvailability({ data: { id: menuItem.id, available: !menuItem.available } }))}
          className={`me-auto inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition-colors disabled:opacity-60 ${
            menuItem.available ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200' : 'border-border bg-card/60 text-text-muted'
          }`}
        >
          <span
            className={`relative h-5 w-9 rounded-full transition-colors ${menuItem.available ? 'bg-emerald-400/80' : 'bg-border'}`}
            aria-hidden
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-text transition-all ${menuItem.available ? 'right-[18px]' : 'right-0.5'}`}
            />
          </span>
          {menuItem.available ? 'متوفر' : 'غير متوفر'}
        </button>
        <MoveButtons
          what="الصنف"
          isFirst={isFirst}
          isLast={isLast}
          disabled={pending}
          onMove={(direction) => void run(() => move({ data: { id: menuItem.id, direction } }))}
        />
      </div>
      {mode === 'confirmDelete' && (
        <ConfirmDelete
          question={`حذف «${menuItem.name}» نهائيًا؟`}
          pending={pending}
          onCancel={() => setMode('view')}
          onConfirm={() => void run(() => remove({ data: { id: menuItem.id } }))}
        />
      )}
    </article>
  )
}

function Thumbnail({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-card">
      {!failed && <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setFailed(true)} />}
    </div>
  )
}
