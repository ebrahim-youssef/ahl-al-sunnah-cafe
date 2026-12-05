import type { PublicMenuItem } from '../../server/cafe'

interface Props {
  menuItem: PublicMenuItem
}

export function MenuItemCard({ menuItem }: Props) {
  const unavailable = !menuItem.available
  return (
    <article
      className={`group surface-card overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-gold/35 hover:shadow-[0_16px_40px_rgba(0,0,0,0.28)] ${
        unavailable ? 'opacity-70' : ''
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-bg-secondary">
        <img
          src={menuItem.imageUrl}
          alt={menuItem.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          onError={(e) => {
            const target = e.currentTarget
            target.style.display = 'none'
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/45 via-transparent to-transparent" />
        {unavailable && (
          <span className="absolute top-3 right-3 rounded-full bg-bg/80 px-3 py-1 text-xs font-semibold text-text-muted border border-border/60">
            غير متوفر
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold leading-7 text-text">{menuItem.name}</h3>
          <div className="shrink-0 text-left">
            {menuItem.price > 0 ? (
              <span className="text-base font-bold text-gold">
                {menuItem.price} <span className="text-xs font-medium text-gold/80">EGP</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-text-muted">السعر عند الطلب</span>
            )}
          </div>
        </div>
        {menuItem.description && (
          <p className="mt-2 text-sm leading-6 text-text-muted line-clamp-2">{menuItem.description}</p>
        )}
      </div>
    </article>
  )
}
