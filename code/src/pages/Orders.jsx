import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MessageCircle, Package, RotateCcw, LogIn } from 'lucide-react'
import { useLiveShared } from '../lib/useLive'
import { auth } from '../lib/auth'
import { share } from '../lib/share'
import { useCart } from '../hooks/useCart'
import { useCatalog } from '../hooks/useCatalog'
import { STORE, EGP, deH, fixSugar, payMethodLabel } from '../seed'
import { cartLine } from '../variants'

const STATUS = {
  'جديد': 'bg-[#FFF3E0] text-[#C45500] border-[#FF9900]/40',
  'بانتظار العربون': 'bg-[#FFF3E0] text-[#C45500] border-[#FF9900]/40',  'تم التاكيد': 'bg-[#E7F4FF] text-[#0B5CAB] border-[#0B5CAB]/30',
  'قيد التجهيز': 'bg-[#F3E8FF] text-[#6B21A8] border-[#6B21A8]/30',
  'تم التسليم': 'bg-[#E7F6EF] text-[#067D62] border-[#067D62]/30',
  'ملغي': 'bg-[#FDECEF] text-[#CC0C39] border-[#CC0C39]/30',
}
const PAYBADGE = {
  'بانتظار التحقق': 'bg-[#FFF3E0] text-[#C45500] border-[#FF9900]/40',
  'عربون بانتظار التحقق': 'bg-[#FFF3E0] text-[#C45500] border-[#FF9900]/40',
  'تم التحقق': 'bg-[#E7F6EF] text-[#067D62] border-[#067D62]/30',
  'مرفوض': 'bg-[#FDECEF] text-[#CC0C39] border-[#CC0C39]/30',
}

const fmtDate = (iso) => {
  const d = new Date(iso || Date.now())
  return d.toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function Orders() {
  const { data: orders, loading } = useLiveShared('orders', { order: '-createdAt' })
  const { products } = useCatalog()
  const cart = useCart()
  const navigate = useNavigate()
  const [signedIn, setSignedIn] = useState(() => auth.isAuthenticated())

  useEffect(() => auth.onAuthChange(() => setSignedIn(auth.isAuthenticated())), [])

  const reorder = (o) => {
    for (const it of o.items || []) {
      const p = products.find((x) => x.id === it.id)
      if (p) cart.add(cartLine(p, { grams: 1000, qty: it.qty || 1 }))
      else if (it.name)
        cart.add({
          key: `${it.id}|re`,
          id: it.id,
          name: it.name,
          image: it.image,
          variant: it.variant || '',
          unitPrice: it.unitPrice || 0,
          qty: it.qty || 1,
        })
    }
    navigate('/cart')
  }

  return (
    <div className="max-w-[1200px] mx-auto w-full px-2 md:px-4 pt-3">
      <div className="card px-4 py-3 flex items-end justify-between">
        <div>
          <h1 className="font-display font-extrabold text-[20px] md:text-[26px]">الطلبات السابقة</h1>
          <p className="text-[12px] text-neutral-600 mt-0.5">تابع حالة طلباتك او اعد طلبك مرة اخرى.</p>
        </div>
        <span className="text-[12.5px] text-neutral-600">{(orders || []).length} طلب</span>
      </div>

      {!signedIn ? (
        <div className="card mt-3 p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <p className="text-[12.5px] text-neutral-700">
            سجّل الدخول لترى طلباتك على كل اجهزتك — الطلبات المُرسلة على هذا الجهاز تظهر بالاسفل ايضاً.
          </p>
          <button
            onClick={async () => {
              await auth.signIn()
              setSignedIn(auth.isAuthenticated())
            }}
            className="btn-orange rounded-full px-4 py-2 text-[13px] font-bold flex items-center justify-center gap-1.5 shrink-0"
          >
            <LogIn className="w-4 h-4" /> تسجيل الدخول
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="card mt-3 p-8 text-center text-[13px] text-neutral-500">جارٍ تحميل الطلبات…</div>
      ) : (orders || []).length === 0 ? (
        <div className="card mt-3 p-10 text-center">
          <Package className="w-12 h-12 text-neutral-300 mx-auto mb-2" />
          <p className="text-[14px] font-bold mb-1">لا توجد طلبات بعد</p>
          <p className="text-[12.5px] text-neutral-600 mb-4">عندما ترسل اول طلب سيظهر هنا مع حالته.</p>
          <Link to="/c/beans" className="btn-yellow rounded-full px-5 py-2.5 text-[13.5px] font-bold">
            ابدا التسوّق
          </Link>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {(orders || []).map((o) => (
            <div key={o.id} className="card overflow-hidden">
              <div className="bg-[#f3f4f5] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 text-[12px]">
                <div className="flex flex-wrap gap-4">
                  <span>
                    <span className="text-neutral-500">رقم الطلب: </span>
                    <b dir="ltr">{o.orderNo || o.id?.slice(0, 8)}</b>
                  </span>
                  <span>
                    <span className="text-neutral-500">التاريخ: </span>
                    {fmtDate(o.placedAt || o.createdAt)}
                  </span>
                  <span>
                    <span className="text-neutral-500">الاجمالي: </span>
                    <b className="text-[#B12704]">{EGP(o.total)}</b>
                  </span>
                  {o.paymentMethod === 'vodafone' || o.paymentMethod === 'instapay' ? (
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${
                        PAYBADGE[o.paymentStatus] || 'bg-neutral-100 text-neutral-700 border-neutral-300'
                      }`}
                    >
                      {payMethodLabel(o.paymentMethod)} — {o.paymentStatus || 'بانتظار التحقق'}
                    </span>
                  ) : null}
                  {Number(o.depositDue) > 0 ? (
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${
                        PAYBADGE[o.depositStatus] || 'bg-neutral-100 text-neutral-700 border-neutral-300'
                      }`}
                    >
                      عربون {EGP(o.depositDue)} — {o.depositStatus || 'بانتظار التحقق'}
                    </span>
                  ) : null}
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full border text-[11.5px] font-bold ${
                    STATUS[deH(o.status)] || 'bg-neutral-100 text-neutral-700 border-neutral-300'
                  }`}
                >
                  {deH(o.status) || 'جديد'}
                </span>
              </div>

              <div className="p-4">
                <div className="grid sm:grid-cols-2 gap-1.5">
                  {(o.items || []).map((it, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 text-[12.5px] border-b border-dashed border-neutral-200 pb-1">
                      <span className="truncate">
                        {it.name}
                        {it.variant ? <span className="text-neutral-500"> — {fixSugar(it.variant)}</span> : null}
                        <span className="text-neutral-500"> × {it.qty}</span>
                      </span>
                      <span className="shrink-0">{EGP(it.total ?? (it.unitPrice || 0) * (it.qty || 1))}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 text-[12px] text-neutral-600 leading-5">
                  <div>التوصيل: {o.gov} — {o.city} — {o.address}</div>
                  {o.paymentMethod === 'vodafone' || o.paymentMethod === 'instapay' ? (
                    <div>
                      الدفع: {payMethodLabel(o.paymentMethod)} — رقم العملية <span dir="ltr">{o.transferRef || '—'}</span>
                    </div>
                  ) : null}
                  {Number(o.depositDue) > 0 ? (
                    <div className="mt-1.5 rounded-md border border-[#FF9900]/40 bg-[#FFF9EF] px-2.5 py-2 leading-6">
                      <div>
                        العربون المقدم: <b>{EGP(o.depositDue)}</b> — رقم العملية{' '}
                        <span dir="ltr">{o.depositRef || o.transferRef || '—'}</span>
                      </div>
                      <div>
                        المتبقي عند الاستلام:{' '}
                        <b>
                          {EGP(o.remainingDue ?? Math.max(0, Number(o.total || 0) - Number(o.depositDue)))}
                        </b>
                      </div>
                      <div>حالة العربون: {o.depositStatus || 'بانتظار التحقق'}</div>
                      {o.depositRejectReason ? <div>سبب الرفض: {o.depositRejectReason}</div> : null}
                    </div>
                  ) : null}
                  {o.notes ? <div>ملاحظات: {o.notes}</div> : null}
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    onClick={() => reorder(o)}
                    className="btn-yellow rounded-full px-3.5 py-2 text-[12.5px] font-bold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> اعادة الطلب
                  </button>
                  <button
                    onClick={() =>
                      share.whatsapp(
                        STORE.whatsapp,
                        `استفسر عن حالة الطلب ${o.orderNo || o.id} — ${o.customerName || ''}`,
                      )
                    }
                    className="border border-neutral-300 rounded-full px-3.5 py-2 text-[12.5px] font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> استفسار على واتساب
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
