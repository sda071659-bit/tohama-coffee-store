import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ChevronLeft,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
  MapPin,
  Check,
  MessageCircle,
} from 'lucide-react'
import { useCatalog } from '../hooks/useCatalog'
import { useCart } from '../hooks/useCart'
import { db } from '../lib/db'
import { share } from '../lib/share'
import {
  STORE,
  EGP,
  gramsOptions,
  canSpice,
  SUGAR_OPTIONS,
  weightLabel,
  unitPrice,
  autoDesc,
  photoCredit,
  isBagImage,
} from '../seed'
import { cartLine } from '../variants'
import ProductImage from '../components/ProductImage'
import { ProductBadge } from '../components/ProductCard'
import Rail from '../components/Rail'

export default function Product() {
  const { id } = useParams()
  const navigate = useNavigate()
  const cart = useCart()
  const { products, categories } = useCatalog()
  const p = products.find((x) => x.id === id)

  const [grams, setGrams] = useState(1000)
  const [spiced, setSpiced] = useState(false)
  const [size, setSize] = useState('D')
  const [sugar, setSugar] = useState(null)
  const [qty, setQty] = useState(1)
  const [fav, setFav] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    setGrams(1000)
    setSpiced(false)
    setSize('D')
    setSugar(null)
    setQty(1)
    setAdded(false)
  }, [id])

  useEffect(() => {
    let alive = true
    db.select('favorites', { productId: id })
      .then((rows) => alive && setFav(rows.length > 0))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [id])

  const spiceable = canSpice(p)
  const options = gramsOptions(p)
  const price = useMemo(
    () => (p ? Number(unitPrice(p, { spiced: spiceable && spiced, grams, size })) : 0),
    [p, spiced, grams, size, spiceable],
  )

  if (!p) {
    return (
      <div className="max-w-[1600px] mx-auto px-3 py-10 text-center">
        <p className="text-[15px] font-bold mb-2">لم نجد هذا المنتج</p>
        <Link to="/" className="link-blue text-[13px]">العودة الى الصفحة الرييسية</Link>
      </div>
    )
  }

  const category = categories.find((c) => c.id === p.cat)
  const similar = products.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 10)
  const alsoLike = products.filter((x) => x.cat !== p.cat).slice(0, 10)
  const credit = photoCredit(p.image)

  const toggleFav = async () => {
    try {
      if (fav) {
        const rows = await db.select('favorites', { productId: p.id })
        for (const r of rows) await db.delete('favorites', r.id)
        setFav(false)
      } else {
        await db.insert('favorites', { productId: p.id, name: p.name, image: p.image })
        setFav(true)
      }
    } catch {
      /* ignore */
    }
  }

  const addToCart = () => {
    cart.add(cartLine(p, { grams, spiced: spiceable && spiced, size, sugar, qty }))
    setAdded(true)
    setTimeout(() => setAdded(false), 2200)
  }

  const buyNow = () => {
    cart.add(cartLine(p, { grams, spiced: spiceable && spiced, size, sugar, qty }))
    navigate('/checkout')
  }

  const askWhatsapp = () => {
    share.whatsapp(
      STORE.whatsapp,
      `مرحبا ${STORE.name}، استفسر عن: ${p.name}${p.perKg ? ` — ${weightLabel(grams)}` : ''}${
        p.priceD && !p.singleSize ? ` — الحجم ${size}` : ''
      } بسعر ${EGP(price)}`,
    )
  }

  return (
    <div className="max-w-[1600px] mx-auto w-full px-2 md:px-4 pt-3">
      <div className="flex items-center gap-1.5 text-[11.5px] text-neutral-600 mb-2 flex-wrap">
        <Link to="/" className="link-blue">الرييسية</Link>
        <ChevronLeft className="w-3 h-3" />
        <Link to={`/c/${p.cat}`} className="link-blue">{category?.name}</Link>
        <ChevronLeft className="w-3 h-3" />
        <span className="text-[#0F1111] font-bold truncate max-w-[180px]">{p.name}</span>
      </div>

      <div className="card p-3 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        {/* Gallery */}
        <div className="lg:col-span-4">
          <div className="relative aspect-square rounded-lg overflow-hidden bg-white border border-neutral-100">
            {!p.crop && (p.fit === 'contain' || isBagImage(p.image)) ? (
              <div className="w-full h-full p-2.5">
                <div className="w-full h-full rounded-md border border-neutral-200 bg-[#fbfbfb] overflow-hidden">
                  <ProductImage image={p.image} name={p.name} contain />
                </div>
              </div>
            ) : (
              <ProductImage image={p.image} name={p.name} crop={p.crop} />
            )}
            {p.badge ? (
              <div className="absolute top-2 right-2">
                <ProductBadge badge={p.badge} />
              </div>
            ) : null}
          </div>
          <div className="flex items-center justify-between mt-2">
            <button
              onClick={toggleFav}
              className={`flex items-center gap-1.5 text-[12.5px] font-bold px-3 py-2 rounded-full border ${
                fav ? 'border-[#CC0C39] text-[#CC0C39] bg-[#FFF3F5]' : 'border-neutral-300 text-neutral-700'
              }`}
            >
              <Heart className={`w-4 h-4 ${fav ? 'fill-[#CC0C39]' : ''}`} />
              {fav ? 'في المفضلة' : 'اضف الى المفضلة'}
            </button>
            <button
              onClick={askWhatsapp}
              className="flex items-center gap-1.5 text-[12.5px] font-bold px-3 py-2 rounded-full border border-neutral-300 text-neutral-700"
            >
              <MessageCircle className="w-4 h-4" /> اسال عن المنتج
            </button>
          </div>
          {credit ? (
            <p className="text-[10px] text-neutral-400 mt-2">صورة المنتج: {credit} / Unsplash</p>
          ) : null}
        </div>

        {/* Info */}
        <div className="lg:col-span-5 min-w-0">
          <h1 className="font-display font-extrabold text-[20px] md:text-[27px] leading-snug text-[#0F1111]">
            {p.name}
          </h1>
          <div className="text-[12px] text-neutral-600 mt-1">
            {p.group} · {STORE.name} — {STORE.latin}
          </div>
          <div className="mt-3 flex items-end gap-2 border-b border-neutral-200 pb-3">
            <span className="text-[26px] md:text-[30px] font-extrabold text-[#B12704] leading-none">
              {EGP(price)}
            </span>
            <span className="text-[11.5px] text-neutral-500 mb-1">
              {p.perKg ? `لـ ${weightLabel(grams)}` : p.priceD ? (p.singleSize ? 'للكوب' : `الحجم ${size}`) : 'للقطعة'}
            </span>
          </div>

          {/* Options */}
          {p.perKg ? (
            <div className="mt-4 space-y-4">
              {spiceable ? (
                <div>
                  <div className="text-[13px] font-extrabold mb-2">
                    نوع التوليفة: <span className="text-[#C45500]">{spiced ? 'محوج' : 'سادة'}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSpiced(false)}
                      className={`px-4 py-2 rounded-md border text-[13px] font-bold ${
                        !spiced ? 'border-[#FF9900] bg-[#FFF9EF]' : 'border-neutral-300'
                      }`}
                    >
                      سادة — {EGP(Math.round(p.perKg * grams) / 1000)}
                    </button>
                    <button
                      onClick={() => setSpiced(true)}
                      className={`px-4 py-2 rounded-md border text-[13px] font-bold ${
                        spiced ? 'border-[#FF9900] bg-[#FFF9EF]' : 'border-neutral-300'
                      }`}
                    >
                      محوج — {EGP(Math.round((p.spicedPerKg || p.perKg) * grams) / 1000)}
                    </button>
                  </div>
                </div>
              ) : null}

              <div>
                <div className="text-[13px] font-extrabold mb-2">
                  الكمية: <span className="text-[#C45500]">{weightLabel(grams)}</span>
                </div>
                <div className="grid grid-cols-4 gap-2 max-h-[260px] overflow-y-auto pe-1">
                  {options.map((g) => (
                    <button
                      key={g}
                      onClick={() => setGrams(g)}
                      className={`py-2 rounded-md border text-[11.5px] md:text-[12.5px] font-bold leading-tight ${
                        grams === g ? 'border-[#FF9900] bg-[#FFF9EF] text-[#0F1111]' : 'border-neutral-300 text-neutral-700'
                      }`}
                    >
                      {weightLabel(g)}
                      <span className="block text-[10px] font-normal text-neutral-500">
                        {EGP(Math.round((spiceable && spiced && p.spicedPerKg ? p.spicedPerKg : p.perKg) * g) / 1000)}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-[11.5px] text-neutral-500 mt-2">
                  سعر الكيلو {EGP(p.perKg)}
                  {spiceable && p.spicedPerKg ? ` — محوج ${EGP(p.spicedPerKg)}` : ''}.
                  {options[0] === 125 && p.cat === 'beans'
                    ? ' الكمية تبدا من 125 جرام وتزيد بمضاعفات 125 جرام (250، 375، 500 ... 1 كيلو، 1.125 كيلو، 1.250 كيلو) حتى 5 كيلو — والسعر يحسب تلقاييا.'
                    : options[0] === 50
                    ? ' الكمية تبدا من 50 جرام وتزيد بمضاعفات 50 جرام حتى 1 كيلو، ثم 2 و3 و4 و5 كيلو — والسعر يحسب تلقاييا.'
                    : ' الاوزان المعروضة اعلاه فقط، والسعر يحسب تلقاييا حسب الوزن.'}
                </p>
              </div>
            </div>
          ) : null}

          {p.priceD ? (
            <div className="mt-4">
              {p.singleSize ? null : (
              <>
              <div className="text-[13px] font-extrabold mb-2">الحجم</div>
              <div className="flex gap-2">
                <button
                  onClick={() => setSize('D')}
                  className={`px-4 py-2 rounded-md border text-[13px] font-bold ${
                    size === 'D' ? 'border-[#FF9900] bg-[#FFF9EF]' : 'border-neutral-300'
                  }`}
                >
                  D — {EGP(p.priceD)}
                </button>
                {p.priceS ? (
                  <button
                    onClick={() => setSize('S')}
                    className={`px-4 py-2 rounded-md border text-[13px] font-bold ${
                      size === 'S' ? 'border-[#FF9900] bg-[#FFF9EF]' : 'border-neutral-300'
                    }`}
                  >
                    S — {EGP(p.priceS)}
                  </button>
                ) : (
                  <span className="px-3 py-2 text-[12px] text-neutral-500 self-center">الحجم S غير متاح</span>
                )}
              </div>
              </>
              )}

              <div className={p.singleSize ? '' : 'mt-4'}>
                <div className="text-[13px] font-extrabold mb-2">
                  كمية السكر: <span className="text-[#C45500]">{sugar || 'لم يتم الاختيار بعد'}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SUGAR_OPTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSugar(s)}
                      className={`px-3.5 py-2 rounded-md border text-[13px] font-bold ${
                        sugar === s ? 'border-[#FF9900] bg-[#FFF9EF]' : 'border-neutral-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <p className="text-[11.5px] text-neutral-500 mt-1.5">
                  اختيار السكر يظهر للمشروبات فقط، ويتم تاكيده قبل اتمام الطلب.
                </p>
              </div>
            </div>
          ) : null}

          {/* Description */}
          <div className="mt-5">
            <h3 className="text-[14px] font-extrabold mb-1.5">عن المنتج</h3>
            <p className="text-[12.5px] md:text-[13px] leading-6 text-neutral-700">
              {p.desc || autoDesc(p)}
            </p>
            <ul className="mt-3 space-y-1 text-[12.5px] text-neutral-700">
              <li>• القسم: {category?.name}</li>
              <li>• المجموعة: {p.group}</li>
              <li>• الوحدة: {p.perKg ? 'سعر الكيلو (يُحسب حسب الوزن)' : p.priceD ? 'كوب' : 'قطعة'}</li>
              <li>• الاسعار بالجنيه المصري وتشمل قيمة المنتج فقط</li>
            </ul>
          </div>
        </div>

        {/* Buy box */}
        <div className="lg:col-span-3">
          <div className="border border-neutral-300 rounded-lg p-4 bg-white lg:sticky lg:top-3">
            <div className="text-[22px] font-extrabold text-[#B12704] leading-none">{EGP(price)}</div>
            <div className="text-[12px] text-neutral-600 mt-1">
              {p.perKg ? `سعر ${weightLabel(grams)}` : p.priceD ? (p.singleSize ? 'سعر الكوب' : `الحجم ${size}`) : 'سعر القطعة'}
            </div>
            <div className="text-[12.5px] text-[#067D62] font-bold mt-2 flex items-center gap-1">
              <Check className="w-4 h-4" /> متوفر في فرع كفر الشيخ
            </div>

            <div className="mt-3">
              <label className="text-[12px] font-bold block mb-1">الكمية</label>
              <div className="flex items-center border border-neutral-300 rounded-md w-fit">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-neutral-700"
                  aria-label="تقليل"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-[14px] font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="px-3 py-2 text-neutral-700"
                  aria-label="زيادة"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="text-[12px] text-neutral-600 mt-3">
              الاجمالي: <span className="font-extrabold text-[#0F1111]">{EGP(price * qty)}</span>
            </div>

            <button
              onClick={addToCart}
              className="btn-yellow w-full mt-3 rounded-full py-2.5 text-[13.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              {added ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
              {added ? 'تمت الاضافة الى السلة' : 'اضف الى السلة'}
            </button>
            <button
              onClick={buyNow}
              className="btn-orange w-full mt-2 rounded-full py-2.5 text-[13.5px] font-bold active:scale-[0.99]"
            >
              اشترِ الان
            </button>

            <div className="mt-4 space-y-2 text-[11.5px] text-neutral-600">
              <div className="flex items-start gap-1.5">
                <Truck className="w-4 h-4 text-[#232F3E] shrink-0 mt-0.5" />
                <span>توصيل داخل كفر الشيخ — يتم تاكيد الطلب على واتساب.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-4 h-4 text-[#232F3E] shrink-0 mt-0.5" />
                <span>{STORE.branch}</span>
              </div>
              <div className="flex items-start gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#232F3E] shrink-0 mt-0.5" />
                <span>طلبك يُرسل مباشرة الى خدمة عملاء {STORE.name}.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Rail title="منتجات مشابهة" subtitle={`المزيد من ${category?.name}`} items={similar} moreTo={`/c/${p.cat}`} />
      <Rail title="عملاء اشتروا ايضاً" items={alsoLike} />
    </div>
  )
}
