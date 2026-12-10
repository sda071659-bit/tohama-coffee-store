import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import ProductCard from './ProductCard'

export default function Rail({ title, subtitle, items, moreTo }) {
  if (!items?.length) return null
  return (
    <section className="mt-4">
      <div className="card px-3 md:px-5 py-4">
        <div className="flex items-baseline justify-between gap-2 mb-3">
          <div>
            <h2 className="font-display font-extrabold text-[17px] md:text-[21px] text-[#0F1111]">{title}</h2>
            {subtitle ? <p className="text-[11.5px] md:text-[12.5px] text-neutral-600 mt-0.5">{subtitle}</p> : null}
          </div>
          {moreTo ? (
            <Link to={moreTo} className="link-blue text-[12.5px] font-bold flex items-center gap-0.5 shrink-0">
              عرض الكل <ChevronLeft className="w-4 h-4" />
            </Link>
          ) : null}
        </div>
        <div className="rail flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 snap-x">
          {items.map((p) => (
            <div key={p.id} className="w-[152px] md:w-[205px] shrink-0 snap-start">
              <ProductCard p={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
