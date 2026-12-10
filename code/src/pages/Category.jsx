import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, SlidersHorizontal, X } from 'lucide-react'
import { useCatalog, productsOfCategory } from '../hooks/useCatalog'
import { startingPrice, EGP, blendRank } from '../seed'
import { catIcon } from '../components/catIcon'
import ProductCard from '../components/ProductCard'

const SORTS = [
  { id: 'featured', label: 'الاكثر رواجاً' },
  { id: 'price-asc', label: 'السعر: من الاقل الى الاعلى' },
  { id: 'price-desc', label: 'السعر: من الاعلى الى الاقل' },
  { id: 'name', label: 'الاسم: ابجدياً' },
]

export default function Category() {
  const { cat } = useParams()
  const { products, categories } = useCatalog()
  const category = categories.find((c) => c.id === cat)
  const Icon = catIcon(cat)

  const [sort, setSort] = useState('featured')
  const [groups, setGroups] = useState([])
  const [maxPrice, setMaxPrice] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const all = useMemo(() => productsOfCategory(products, category), [products, category])
  const groupList = [...new Set(all.map((p) => p.group).filter(Boolean))]
  const parent = category?.parent ? categories.find((c) => c.id === category.parent) : null
  // الاقسام الفرعية (مناشئ البن الصافي: البرازيلي، الاثيوبي، الكولمبي، الهندي)
  const children = useMemo(
    () =>
      categories
        .filter((c) => c.parent && c.parent === category?.id)
        .map((c) => ({ ...c, count: productsOfCategory(products, c).length })),
    [categories, category, products],
  )

  const list = useMemo(() => {
    let out = all.filter((p) => {
      const price = startingPrice(p)
      if (minPrice && price < Number(minPrice)) return false
      if (maxPrice && price > Number(maxPrice)) return false
      if (groups.length && !groups.includes(p.group)) return false
      return true
    })
    if (sort === 'price-asc') out = [...out].sort((a, b) => startingPrice(a) - startingPrice(b))
    else if (sort === 'price-desc') out = [...out].sort((a, b) => startingPrice(b) - startingPrice(a))
    else if (sort === 'name') out = [...out].sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'))
    else if (category?.id === 'beans') out = [...out].sort((a, b) => blendRank(a) - blendRank(b))
    else
      out = [...out].sort(
        (a, b) =>
          ['best', 'featured', 'new', undefined].indexOf(a.badge) -
          ['best', 'featured', 'new', undefined].indexOf(b.badge),
      )
    return out
  }, [all, sort, groups, minPrice, maxPrice, category])

  const toggleGroup = (g) =>
    setGroups((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]))

  const clearAll = () => {
    setGroups([])
    setMinPrice('')
    setMaxPrice('')
    setSort('featured')
  }

  const filterPanel = (
    <div className="space-y-5">
      <div>
        <h4 className="text-[13px] font-extrabold mb-2">النطاق السعري</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="decimal"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="من"
            className="w-full border border-neutral-300 rounded-md px-2 py-1.5 text-[13px] outline-none focus:border-[#FF9900]"
          />
          <span className="text-neutral-400">—</span>
          <input
            type="number"
            inputMode="decimal"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="الى"
            className="w-full border border-neutral-300 rounded-md px-2 py-1.5 text-[13px] outline-none focus:border-[#FF9900]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[100, 300, 600, 1000].map((v) => (
            <button
              key={v}
              onClick={() => setMaxPrice(String(v))}
              className="text-[11.5px] border border-neutral-300 rounded-full px-2.5 py-1 hover:border-[#FF9900] hover:bg-[#FFF9EF]"
            >
              حتى {EGP(v)}
            </button>
          ))}
        </div>
      </div>

      {groupList.length > 1 ? (
        <div>
          <h4 className="text-[13px] font-extrabold mb-2">المجموعة</h4>
          <div className="space-y-1.5">
            {groupList.map((g) => (
              <label key={g} className="flex items-center gap-2 text-[12.5px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={groups.includes(g)}
                  onChange={() => toggleGroup(g)}
                  className="w-4 h-4 accent-[#FF9900]"
                />
                {g}
              </label>
            ))}
          </div>
        </div>
      ) : null}

      <button onClick={clearAll} className="link-blue text-[12.5px] font-bold">
        ازالة كل عوامل التصفية
      </button>
    </div>
  )

  return (
    <div className="max-w-[1600px] mx-auto w-full px-2 md:px-4 pt-3">
      <div className="flex items-center gap-1.5 text-[11.5px] text-neutral-600 mb-2 flex-wrap">
        <Link to="/" className="link-blue">الرييسية</Link>
        <ChevronLeft className="w-3 h-3" />
        {parent ? (
          <>
            <Link to={`/c/${parent.id}`} className="link-blue">{parent.name}</Link>
            <ChevronLeft className="w-3 h-3" />
          </>
        ) : null}
        <span className="text-[#0F1111] font-bold">{category?.name || 'قسم'}</span>
      </div>

      <div className="card p-4 md:p-5 flex items-start gap-3">
        <span className="w-12 h-12 rounded-full bg-[#FFF3E0] grid place-items-center shrink-0">
          <Icon className="w-6 h-6 text-[#C45500]" />
        </span>
        <div>
          <h1 className="font-display font-extrabold text-[20px] md:text-[26px] leading-tight">
            {category?.name || 'قسم'}
          </h1>
          {category?.id === 'beans' ? null : (
            <p className="text-[12px] md:text-[13px] text-neutral-600 mt-1">
              {category?.blurb || 'منتجات تهامة'} — {all.length} منتجاً
            </p>
          )}
        </div>
      </div>

      {children.length ? (
        <section className="card mt-3 p-3 md:p-4">
          <div className="flex items-baseline justify-between mb-2.5">
            <h2 className="font-display font-extrabold text-[15px] md:text-[19px]">اختر المنشأ</h2>
            <span className="text-[11.5px] text-neutral-500">{children.length} مناشئ</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
            {children.map((c) => {
              const CIcon = catIcon(c.id)
              return (
                <Link
                  key={c.id}
                  to={`/c/${c.id}`}
                  className="border border-neutral-200 rounded-lg p-3 flex items-center gap-2.5 hover:border-[#FF9900] hover:bg-[#FFF9EF] transition-colors"
                >
                  <span className="w-10 h-10 rounded-full bg-[#FFF3E0] grid place-items-center shrink-0">
                    <CIcon className="w-5 h-5 text-[#C45500]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-bold text-[#0F1111] leading-4">{c.name}</span>
                    <span className="block text-[11px] text-neutral-500 mt-0.5">{c.count} منتجاً</span>
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      ) : null}

      <div className="mt-3 flex gap-3 items-start">
        {/* Filters — desktop */}
        <aside className="hidden lg:block w-60 shrink-0 card p-4 sticky top-3">
          <h3 className="font-display font-extrabold text-[15px] mb-3">تصفية النتايج</h3>
          {filterPanel}
        </aside>

        <div className="flex-1 min-w-0">
          <div className="card px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[12px] text-neutral-600">
              {list.length} من {all.length} منتجاً
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(true)}
                className="lg:hidden flex items-center gap-1 text-[12.5px] font-bold border border-neutral-300 rounded-full px-3 py-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> تصفية
              </button>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="text-[12.5px] border border-neutral-300 rounded-md px-2 py-1.5 bg-white outline-none"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {list.length === 0 ? (
            <div className="card mt-3 p-8 text-center">
              <p className="text-[14px] font-bold mb-1">لا توجد منتجات مطابقة</p>
              <p className="text-[12.5px] text-neutral-600 mb-3">جرّب توسيع النطاق السعري او ازالة التصفية.</p>
              <button onClick={clearAll} className="btn-yellow rounded-full px-4 py-2 text-[13px] font-bold">
                ازالة التصفية
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 mt-3">
              {list.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filters — mobile sheet */}
      {showFilters ? (
        <div
          className="lg:hidden fixed inset-0 z-[60] flex items-end justify-center bg-black/50"
          style={{ height: 'var(--visual-height, 100dvh)' }}
        >
          <div
            className="w-full bg-white rounded-t-2xl p-4 overflow-y-auto"
            style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 3rem)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-extrabold text-[16px]">تصفية النتايج</h3>
              <button onClick={() => setShowFilters(false)} aria-label="اغلاق" className="p-2">
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
            <button
              onClick={() => setShowFilters(false)}
              className="btn-orange w-full mt-4 rounded-full py-2.5 font-bold text-[13.5px]"
            >
              عرض {list.length} منتجاً
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
