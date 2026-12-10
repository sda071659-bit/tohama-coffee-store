import { Link, useNavigate } from 'react-router-dom'
import { Check, Heart, ShoppingCart, Zap } from 'lucide-react'
import { useState } from 'react'
import ProductImage from './ProductImage'
import { EGP, isBagImage, photoUrl } from '../seed'
import { cartLine } from '../variants'
import { useCart } from '../hooks/useCart'
import { useFavorites } from '../hooks/useFavorites'

export const BADGES = {
  best: { label: 'الاكثر مبيعاً', cls: 'bg-[#CC0C39] text-white' },
  featured: { label: 'مميز', cls: 'bg-[#232F3E] text-white' },
  new: { label: 'جديد', cls: 'bg-[#067D62] text-white' },
}

export function ProductBadge({ badge }) {
  const b = BADGES[badge]
  if (!b) return null
  return (
    <span className={`text-[10px] font-bold px-2 py-[3px] rounded-sm shadow-sm ${b.cls}`}>{b.label}</span>
  )
}

export function ProductPrice({ p, size = 'md' }) {
  const big = size === 'md' ? 'text-[17px]' : 'text-[15px]'
  // قسم التوليفات: السعر الاساسي فقط (بلا «سعر الكيلو» ولا «يبدأ من»)
  if (p.perKg && p.cat === 'beans') {
    return <div className={`${big} font-bold text-[#B12704]`}>{EGP(p.perKg)}</div>
  }
  if (p.perKg) {
    return (
      <div className="leading-tight">
        <div className="text-[11px] text-neutral-500">سعر الكيلو</div>
        <div className={`${big} font-bold text-[#B12704]`}>{EGP(p.perKg)}</div>
        <div className="text-[11px] text-neutral-500">
          {p.cat === 'beans' || p.cat === 'pure'
            ? `يبدا من ${EGP(Math.round((p.perKg * 50) / 1000))} لـ 50 جم`
            : `يبدا من ${EGP(Math.round(p.perKg / 8))} لـ 125 جم`}
        </div>
      </div>
    )
  }
  if (p.priceD) {
    return (
      <div className="leading-tight">
        <div className={`${big} font-bold text-[#B12704]`}>
          {EGP(p.priceD)}{' '}
          {p.singleSize ? null : <span className="text-[11px] font-normal text-neutral-500">D</span>}
        </div>
        {p.priceS ? (
          <div className="text-[12px] text-[#B12704]">
            {EGP(p.priceS)} <span className="text-[11px] font-normal text-neutral-500">S</span>
          </div>
        ) : null}
      </div>
    )
  }
  return <div className={`${big} font-bold text-[#B12704]`}>{EGP(p.price)}</div>
}

export default function ProductCard({ p }) {
  const cart = useCart()
  const favorite = useFavorites()
  const navigate = useNavigate()
  const [added, setAdded] = useState(false)
  const [faved, setFaved] = useState(false)
  const isFav = favorite.isFav(p.id) || faved

  const hasPhoto = !!photoUrl(p.image)
  const isBag = hasPhoto && isBagImage(p.image)

  const add = () => {
    cart.add(cartLine(p))
    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }

  const buyNow = () => {
    cart.add(cartLine(p))
    navigate('/checkout')
  }

  const toggleFav = async () => {
    setFaved(!isFav)
    await favorite.toggle(p)
  }

  return (
    <div className="card overflow-hidden flex flex-col group hover:shadow-lg transition-shadow duration-200">
      <div className="relative bg-white">
        <Link to={`/p/${p.id}`} className="block">
          <div className="aspect-square overflow-hidden">
            {hasPhoto && (p.fit === 'contain' || isBag) ? (
              <div className="w-full h-full p-2">
                <div className="w-full h-full rounded-md border border-neutral-200 bg-[#fbfbfb] overflow-hidden">
                  <ProductImage
                    image={p.image}
                    name={p.name}
                    contain
                    imgClassName="group-hover:scale-[1.04] transition-transform duration-500"
                  />
                </div>
              </div>
            ) : (
              <ProductImage
                image={p.image}
                name={p.name}
                crop={p.crop}
                imgClassName={hasPhoto ? 'group-hover:scale-[1.04] transition-transform duration-500' : ''}
              />
            )}
          </div>
        </Link>
        {p.badge ? (
          <div className="absolute top-2 right-2 flex flex-col gap-1 items-end pointer-events-none">
            <ProductBadge badge={p.badge} />
          </div>
        ) : null}
        <button
          type="button"
          onClick={toggleFav}
          aria-label={isFav ? 'ازالة من المفضلة' : 'اضف الى المفضلة'}
          className="absolute top-2 left-2 bg-white/95 border border-neutral-200 rounded-full w-8 h-8 grid place-items-center shadow-sm text-neutral-400 hover:text-[#CC0C39]"
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-[#CC0C39] text-[#CC0C39]' : ''}`} />
        </button>
      </div>

      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <Link
          to={`/p/${p.id}`}
          className="text-[13px] md:text-[14px] leading-5 text-[#0F1111] hover:text-[#c45500] line-clamp-2 min-h-[40px]"
        >
          {p.name}
          {p.group && p.cat !== 'pure' && p.cat !== 'beans' ? <span className="text-neutral-500"> — {p.group}</span> : null}
        </Link>
        <ProductPrice p={p} size="sm" />
        {p.cat === 'beans' ? null : <div className="text-[11px] font-bold text-[#067D62]">متوفر في الفرع</div>}
        <div className="mt-auto pt-1 space-y-1.5">
          <button
            type="button"
            onClick={add}
            className="btn-yellow w-full rounded-full text-[12px] font-bold text-[#0F1111] py-1.5 px-3 flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
          >
            {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
            {added ? 'تمت الاضافة' : 'اضف الى السلة'}
          </button>
          <button
            type="button"
            onClick={buyNow}
            className="btn-orange w-full rounded-full text-[12px] font-bold text-[#0F1111] py-1.5 px-3 flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
          >
            <Zap className="w-3.5 h-3.5" /> اشترِ الان
          </button>
        </div>
      </div>
    </div>
  )
}
