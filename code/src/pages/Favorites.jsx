import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useLive } from '../lib/useLive'
import { useCatalog } from '../hooks/useCatalog'
import ProductCard from '../components/ProductCard'

export default function Favorites() {
  const { data: rows, loading } = useLive('favorites', { order: '-createdAt' })
  const { products } = useCatalog()

  const items = (rows || [])
    .map((r) => products.find((p) => p.id === r.productId))
    .filter(Boolean)
    .filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i)

  return (
    <div className="max-w-[1200px] mx-auto w-full px-2 md:px-4 pt-3">
      <div className="card px-4 py-3 flex items-end justify-between">
        <div>
          <h1 className="font-display font-extrabold text-[20px] md:text-[26px]">قايمة المفضلة</h1>
          <p className="text-[12px] text-neutral-600 mt-0.5">المنتجات التي حفظتها لتعود اليها بسرعة.</p>
        </div>
        <span className="text-[12.5px] text-neutral-600">{items.length} منتج</span>
      </div>

      {loading ? (
        <div className="card mt-3 p-8 text-center text-[13px] text-neutral-500">جارٍ التحميل…</div>
      ) : items.length === 0 ? (
        <div className="card mt-3 p-10 text-center">
          <Heart className="w-12 h-12 text-neutral-300 mx-auto mb-2" />
          <p className="text-[14px] font-bold mb-1">لا توجد منتجات في المفضلة</p>
          <p className="text-[12.5px] text-neutral-600 mb-4">
            اضغط على القلب في اي بطاقة منتج او في صفحة المنتج لاضافته هنا.
          </p>
          <Link to="/" className="btn-yellow rounded-full px-5 py-2.5 text-[13.5px] font-bold">
            تصفّح المتجر
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 mt-3">
          {items.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  )
}
