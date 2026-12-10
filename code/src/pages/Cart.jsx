import { Link, useNavigate } from 'react-router-dom'
import { Coffee, Minus, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { useCatalog } from '../hooks/useCatalog'
import { EGP, gramsOptions, SUGAR_OPTIONS, weightLabel, isBagImage } from '../seed'
import { cartLine, lineVariant } from '../variants'
import ProductImage from '../components/ProductImage'
import { drinkCropById } from '../drinkImages'

export default function Cart() {
  const cart = useCart()
  const navigate = useNavigate()
  const { products } = useCatalog()

  const findProduct = (id) => products.find((p) => p.id === id)

  const changeWeight = (line, patch) => {
    const p = findProduct(line.id)
    if (!p) return
    cart.remove(line.key)
    cart.add(
      cartLine(p, {
        grams: patch.grams ?? line.grams ?? 1000,
        spiced: patch.spiced ?? line.spiced ?? false,
        size: patch.size ?? line.size ?? 'D',
        sugar: line.sugar || null,
        qty: line.qty,
      }),
    )
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-[1600px] mx-auto w-full px-3 pt-6">
        <div className="card p-8 md:p-14 text-center max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#FFF3E0] grid place-items-center mx-auto mb-3">
            <Coffee className="w-8 h-8 text-[#C45500]" />
          </div>
          <h1 className="font-display font-extrabold text-[20px] mb-1">سلة التسوق فارغة</h1>
          <p className="text-[13px] text-neutral-600 mb-5">
            ابدا من التوليفات واساليب التحضير والمشروبات — اسعار الجملة في انتظارك.
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <Link to="/c/beans" className="btn-orange rounded-full px-5 py-2.5 text-[13.5px] font-bold">
              تسوّق التوليفات
            </Link>
            <Link to="/" className="border border-neutral-300 rounded-full px-5 py-2.5 text-[13.5px] font-bold">
              العودة للمتجر
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-[1600px] mx-auto w-full px-2 md:px-4 pt-3">
      <div className="card px-4 py-3 flex items-end justify-between">
        <h1 className="font-display font-extrabold text-[20px] md:text-[26px]">سلة التسوق</h1>
        <span className="text-[12.5px] text-neutral-600">{cart.count} قطعة</span>
      </div>

      <div className="mt-3 grid grid-cols-1 lg:grid-cols-3 gap-3 items-start">
        <div className="lg:col-span-2 card divide-y divide-neutral-200">
          {cart.items.map((line) => {
            const p = findProduct(line.id)
            return (
              <div key={line.key} className="p-3 md:p-4 flex gap-3">
                <Link to={`/p/${line.id}`} className="w-20 h-20 md:w-24 md:h-24 rounded-md overflow-hidden bg-white border border-neutral-100 shrink-0">
                  <ProductImage image={line.image} name={line.name} crop={line.crop || drinkCropById(line.id)} contain={isBagImage(line.image)} />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/p/${line.id}`} className="text-[13px] md:text-[14.5px] font-bold leading-5 hover:text-[#c45500] line-clamp-2">
                      {line.name}
                    </Link>
                    <button
                      onClick={() => cart.remove(line.key)}
                      className="text-neutral-500 hover:text-[#CC0C39] p-1 shrink-0"
                      aria-label="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {lineVariant(line) ? (
                    <div className="text-[11.5px] text-neutral-600 mt-0.5">{lineVariant(line)}</div>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    {line.kind === 'kg' ? (
                      <select
                        value={line.grams}
                        onChange={(e) => changeWeight(line, { grams: Number(e.target.value) })}
                        className="text-[11.5px] border border-neutral-300 rounded-md px-2 py-1 bg-white"
                      >
                        {gramsOptions(p || { cat: 'beans' }).map((g) => (
                          <option key={g} value={g}>{weightLabel(g)}</option>
                        ))}
                      </select>
                    ) : null}
                    {line.kind === 'kg' && p?.spicedPerKg && p?.cat !== 'instant' && p?.cat !== 'french' && line.id !== 'beans-espresso' ? (
                      <label className="flex items-center gap-1.5 text-[11.5px] border border-neutral-300 rounded-md px-2 py-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!line.spiced}
                          onChange={(e) => changeWeight(line, { spiced: e.target.checked })}
                          className="w-3.5 h-3.5 accent-[#FF9900]"
                        />
                        محوج
                      </label>
                    ) : null}
                    {line.kind === 'cup' && p?.priceS ? (
                      <select
                        value={line.size}
                        onChange={(e) => changeWeight(line, { size: e.target.value })}
                        className="text-[11.5px] border border-neutral-300 rounded-md px-2 py-1 bg-white"
                      >
                        <option value="D">الحجم D</option>
                        <option value="S">الحجم S</option>
                      </select>
                    ) : null}
                    {line.kind === 'cup' ? (
                      <select
                        value={line.sugar || ''}
                        onChange={(e) => cart.setSugar(line.key, e.target.value || null)}
                        className={`text-[11.5px] border rounded-md px-2 py-1 bg-white ${
                          line.sugar ? 'border-neutral-300' : 'border-[#CC0C39]'
                        }`}
                      >
                        <option value="">كمية السكر</option>
                        {SUGAR_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    ) : null}

                    <div className="flex items-center border border-neutral-300 rounded-md">
                      <button onClick={() => cart.setQty(line.key, line.qty - 1)} className="px-2 py-1" aria-label="تقليل">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-[13px] font-bold">{line.qty}</span>
                      <button onClick={() => cart.setQty(line.key, line.qty + 1)} className="px-2 py-1" aria-label="زيادة">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-left shrink-0">
                  <div className="text-[14px] md:text-[15.5px] font-extrabold text-[#B12704]">
                    {EGP(line.unitPrice * line.qty)}
                  </div>
                  <div className="text-[10.5px] text-neutral-500">{EGP(line.unitPrice)} للوحدة</div>
                </div>
              </div>
            )
          })}

          <div className="p-3 flex items-center justify-between">
            <Link to="/" className="link-blue text-[12.5px] font-bold">العودة للتسوق</Link>
            <span className="text-[13px] text-neutral-700">
              اجمالي المنتجات: <b className="text-[#0F1111]">{EGP(cart.subtotal)}</b>
            </span>
          </div>
        </div>

        <div className="card p-4 lg:sticky lg:top-3">
          <h2 className="font-display font-extrabold text-[16px] mb-3">ملخص الطلب</h2>
          <div className="space-y-1.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-neutral-600">عدد القطع</span>
              <span>{cart.count}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">المجموع الفرعي</span>
              <span>{EGP(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">التوصيل</span>
              <span className="text-[12px] text-neutral-500">يُحدَّد عند التاكيد</span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 mt-2 text-[15px] font-extrabold">
              <span>الاجمالي</span>
              <span className="text-[#B12704]">{EGP(cart.subtotal)}</span>
            </div>
          </div>
          <button
            onClick={() => navigate('/checkout')}
            className="btn-orange w-full mt-3 rounded-full py-2.5 text-[13.5px] font-bold"
          >
            اتمام الطلب
          </button>
          <div className="flex items-start gap-1.5 text-[11.5px] text-neutral-600 mt-3">
            <ShieldCheck className="w-4 h-4 text-[#067D62] shrink-0 mt-0.5" />
            <span>بعد التاكيد تُرسل تفاصيل الطلب الى واتساب خدمة العملاء لتاكيده معك.</span>
          </div>
        </div>
      </div>
    </div>
  )
}
