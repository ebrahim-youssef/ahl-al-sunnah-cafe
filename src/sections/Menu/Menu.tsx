import { Search, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CategoryTabs } from '../../components/CategoryTabs/CategoryTabs'
import { ProductCard } from '../../components/ProductCard/ProductCard'
import { categories } from '../../data/categories'
import { products } from '../../data/products'
import { useInView } from '../../hooks/useInView'

export function Menu() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [query, setQuery] = useState('')
  const { ref, visible } = useInView<HTMLDivElement>()

  const sortedCategories = useMemo(() => [...categories].sort((a, b) => a.order - b.order), [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      if (!p.available) return false
      const byCat = activeCategory === 'all' || p.categoryId === activeCategory
      const byQuery = !q || p.name.toLowerCase().includes(q) || (p.description?.toLowerCase().includes(q) ?? false)
      return byCat && byQuery
    })
  }, [activeCategory, query])

  return (
    <section id="menu" className="section-padding bg-[linear-gradient(180deg,#160f0b_0%,#1c130e_50%,#160f0b_100%)]">
      <div className="container-main">
        <div ref={ref} className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-gold/80">المنيو</p>
            <h2 className="text-3xl font-extrabold text-text sm:text-4xl md:text-5xl">
              اكتشف <span className="gold-gradient-text">أصنافنا</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-text-muted sm:text-base">
              تشكيلة مختارة بعناية لتناسب كل الأذواق. تصفح التصنيفات أو ابحث عن الصنف الذي تريده.
            </p>
          </div>

          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="md:flex-1">
              <CategoryTabs categories={sortedCategories} active={activeCategory} onChange={setActiveCategory} />
            </div>
            <div className="relative w-full md:w-72">
              <Search size={16} className="absolute top-1/2 right-3 -translate-y-1/2 text-text-muted/60" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن منتج..."
                className="w-full rounded-xl border border-border/60 bg-card/30 py-3 pr-10 pl-4 text-sm text-text placeholder:text-text-muted/50 focus:border-gold/50 focus:outline-none"
                aria-label="البحث عن منتج"
              />
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gold/10 text-gold">
                <SearchX size={24} />
              </div>
              <p className="text-lg font-bold text-text">لا توجد نتائج</p>
              <p className="mt-2 max-w-md text-sm leading-7 text-text-muted">
                لم نجد أصنافًا تطابق بحثك. جرّب كلمة مختلفة أو اختر تصنيفًا آخر.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
