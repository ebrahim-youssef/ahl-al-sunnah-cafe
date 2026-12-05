import type { PublicCategory } from '../../server/cafe'

interface Props {
  categories: Pick<PublicCategory, 'id' | 'name'>[]
  active: number | 'all'
  onChange: (id: number | 'all') => void
}

export function CategoryTabs({ categories, active, onChange }: Props) {
  return (
    <div className="relative">
      <div
        className="flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:justify-center sm:overflow-visible"
        role="tablist"
        aria-label="تصنيفات المنيو"
      >
        <button
          type="button"
          role="tab"
          aria-selected={active === 'all'}
          onClick={() => onChange('all')}
          className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition border ${
            active === 'all'
              ? 'bg-gold text-[#1a120d] border-gold shadow-[0_8px_24px_rgba(221,166,108,0.2)]'
              : 'bg-card/40 text-text-muted border-border/60 hover:border-gold/40 hover:text-text'
          }`}
        >
          الكل
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={active === cat.id}
            onClick={() => onChange(cat.id)}
            className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition border ${
              active === cat.id
                ? 'bg-gold text-[#1a120d] border-gold shadow-[0_8px_24px_rgba(221,166,108,0.2)]'
                : 'bg-card/40 text-text-muted border-border/60 hover:border-gold/40 hover:text-text'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </div>
  )
}
