import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import { useCatalog, searchProducts } from '../hooks/useCatalog'
import { startingPrice, EGP } from '../seed'
import ProductCard from '../components/ProductCard'

const SORTS = [
  { id: 'relevance', label: 'الاكثر صلة' },
  { id: 'price-asc', label: 'السعر: من الاقل الى الاعلى' },
  { id: 'price-desc', label: 'السعر: من الاعلى الى الاقل' },
  { id: 'name', label: 'الاسم: ابجدياً' },
]

export default function Search() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const { products, categories } = useCatalog()

  const [sort, setSort] = useState('relevance')
  const [cats, setCats] = useState([])
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [open, setOpen] = useState(false)

  const base = useMemo(() => (q.trim() ? searchProducts(products, q) : products), [products, q])

  const list = useMemo(() => {
    let out = base.filter((p) => {
      const price = startingPrice(p)
      if (cats.length && !cats.includes(p.cat)) return false
      if (minPrice && price < Number(minPrice)) return false
      if (maxPrice && price > Number(maxPrice)) return false
      return true
    })
    if (sort === 'price-asc') out = [...out].sort((a, b) => startingPrice(a) - startingPrice(b))
    else if (sort === 'price-desc') out = [...out].sort((a, b) => startingPrice(b) - startingPrice(a))
    else if (sort === 'name') out = [...out].sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'))
    return out
  }, [base, sort, cats, minPrice, maxPrice])

  const toggleCat = (id) => setCats((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const filters = (
    <div className="space-y-5">
      <div>
        <h4 className="text-[13px] font-extrabold mb-2">القسم</h4>
        <div className="space-y-1.5 max-h-56 overflow-y-auto pe-1">
          {categories.map((c) => (
            <label key={c.id} className="flex items-center gap-2 text-[12.5px] cursor-pointer">
              <input
                type="checkbox"
                checked={cats.includes(c.id)}
                onChange={() => toggleCat(c.id)}
                className="w-4 h-4 accent-[#FF9900]"
              />
              {c.name}
            </label>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-[13px] font-extrabold mb-2">السعر (يبدا من)</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="من"
            className="w-full border border-neutral-300 rounded-md px-2 py-1.5 text-[13px] outline-none focus:border-[#FF9900]"
          />
          <span className="text-neutral-400">—</span>
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="الى"
            className="w-full border border-neutral-300 rounded-md px-2 py-1.5 text-[13px] outline-none focus:border-[#FF9900]"
          />
        </div>
      </div>
      <button
        onClick={() => {
          setCats([])
          setMinPrice('')
          setMaxPrice('')
          setSort('relevance')
        }}
        className="link-blue text-[12.5px] font-bold"
      >
        ازالة كل عوامل التصفية
      </button>
    </div>
  )

  return (
    <div className="max-w-[1600px] mx-auto w-full px-2 md:px-4 pt-3">
      <div className="card px-4 py-3">
        <h1 className="font-display font-extrabold text-[17px] md:text-[21px]">
          {q.trim() ? `نتايج البحث عن «${q.trim()}»` : 'كل منتجات تهامة'}
        </h1>
        <p className="text-[12px] text-neutral-600 mt-1">
          {list.length} منتجاً
          {minPrice || maxPrice
            ? ` داخل النطاق ${minPrice ? EGP(minPrice) : 'البداية'} — ${maxPrice ? EGP(maxPrice) : 'ما فوق'}`
            : ''}
        </p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {categories.slice(0, 6).map((c) => (
            <Link
              key={c.id}
              to={`/c/${c.id}`}
              className="text-[11.5px] border border-neutral-300 rounded-full px-2.5 py-1 hover:border-[#FF9900] hover:bg-[#FFF9EF]"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-3 flex gap-3 items-start">
        <aside className="hidden lg:block w-60 shrink-0 card p-4 sticky top-3">
          <h3 className="font-display font-extrabold text-[15px] mb-3">تصفية النتايج</h3>
          {filters}
        </aside>

        <div className="flex-1 min-w-0">
          <div className="card px-3 py-2 flex items-center justify-end gap-2">
            <button
              onClick={() => setOpen(true)}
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

          {list.length === 0 ? (
            <div className="card mt-3 p-8 text-center">
              <p className="text-[14px] font-bold mb-1">لا توجد نتايج مطابقة</p>
              <p className="text-[12.5px] text-neutral-600">جرّب كلمة اخرى مثل «توليفة» او «كنكة» او «سيرب».</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-3 mt-3">
              {list.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {open ? (
        <div
          className="lg:hidden fixed inset-0 z-[60] flex items-end bg-black/50"
          style={{ height: 'var(--visual-height, 100dvh)' }}
        >
          <div
            className="w-full bg-white rounded-t-2xl p-4 overflow-y-auto"
            style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 3rem)' }}
          >
            <h3 className="font-display font-extrabold text-[16px] mb-3">تصفية النتايج</h3>
            {filters}
            <button
              onClick={() => setOpen(false)}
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
