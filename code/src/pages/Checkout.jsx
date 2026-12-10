import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, ChevronLeft, ExternalLink, Landmark, MessageCircle, ShieldCheck, Truck } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { useGov } from '../components/SiteHeader'
import { db } from '../lib/db'
import { share } from '../lib/share'
import { auth } from '../lib/auth'
import {
  STORE,
  EGP,
  SUGAR_OPTIONS,
  isBagImage,
  CHECKOUT_DEFAULTS,
  depositFor,
  INSTAPAY_EMPTY,
  instapayReady,
} from '../seed'
import { useLiveShared } from '../lib/useLive'
import { lineVariant } from '../variants'
import { GOVERNORATES } from '../geo'
import ProductImage from '../components/ProductImage'
import { drinkCropById } from '../drinkImages'

const empty = { name: '', phone: '', gov: '', city: '', address: '', notes: '' }

export default function Checkout() {
  const cart = useCart()
  const navigate = useNavigate()
  const [gov] = useGov()
  const [form, setForm] = useState({ ...empty, gov })
  const [errors, setErrors] = useState({})
  const [sugarError, setSugarError] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [orderNo, setOrderNo] = useState('')
  const [sentText, setSentText] = useState('')
  const [sentTotal, setSentTotal] = useState(0)
  const [sentDeposit, setSentDeposit] = useState(0)
  const [sentRemaining, setSentRemaining] = useState(0)
  const [payMethod, setPayMethod] = useState('cod')
  const [transferRef, setTransferRef] = useState('')
  const [payError, setPayError] = useState('')
  const [copied, setCopied] = useState('')

  // اعدادات العربون تُقرأ من قاعدة البيانات (يحددها صاحب المتجر من لوحة التحكم)
  const { data: settingsRows } = useLiveShared('settings')
  const depositCfg = useMemo(() => {
    const row = (settingsRows || []).find((r) => r && r.id === 'checkout') || {}
    return { ...CHECKOUT_DEFAULTS, ...row }
  }, [settingsRows])

  // بيانات حساب انستا باي كما حفظها صاحب المتجر من لوحة التحكم
  const ip = useMemo(
    () => ({ ...INSTAPAY_EMPTY, ...((settingsRows || []).find((r) => r && r.id === 'instapay') || {}) }),
    [settingsRows],
  )
  const ipReady = instapayReady(ip)
  const ipTarget = [ip.address, ip.phone].filter((x) => String(x || '').trim()).join(' — ')

  const total = cart.subtotal
  const threshold = Number(depositCfg.depositThreshold) || 0
  const depositEnabled = Number(depositCfg.depositValue) > 0
  // انستا باي = سداد كامل المبلغ مقدماً، الدفع عند الاستلام = عربون (إن وجب)
  const depositDue = payMethod === 'instapay' ? total : depositFor(total, depositCfg)
  const remainingDue = Math.max(0, Math.round((total - depositDue) * 100) / 100)
  // العربون لو اختار العميل الدفع عند الاستلام
  const codDeposit = depositFor(total, depositCfg)
  const codRemaining = Math.max(0, Math.round((total - codDeposit) * 100) / 100)
  const needsDeposit = depositDue > 0
  const refIsDeposit = payMethod !== 'instapay'
  // رقم العملية مطلوب فقط لو بيانات حساب انستا باي متاحة للعميل
  const needsRef = needsDeposit && ipReady

  useEffect(() => {
    if (!ipReady && payMethod === 'instapay') setPayMethod('cod')
  }, [ipReady, payMethod])

  const copy = async (val, tag) => {
    const ok = await share.copy(val)
    setCopied(ok ? tag : '')
    setTimeout(() => setCopied(''), 1800)
  }

  useEffect(() => {
    setForm((f) => (f.gov ? f : { ...f, gov }))
  }, [gov])

  useEffect(() => {
    let alive = true
    db.select('addresses', { isDefault: true })
      .then((rows) => {
        const a = rows[0]
        if (a && alive) {
          setForm((f) => ({
            ...f,
            name: f.name || a.name || '',
            phone: f.phone || a.phone || '',
            gov: a.gov || f.gov,
            city: f.city || a.city || '',
            address: f.address || a.address || '',
          }))
        }
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const validate = () => {
    if (needsRef && transferRef.trim().replace(/\s/g, '').length < 6) {
      setPayError(
        refIsDeposit
          ? 'اكتب رقم مرجع تحويل العربون بعد ارسال المبلغ عبر انستا باي'
          : 'اكتب رقم مرجع التحويل بعد ارسال المبلغ عبر انستا باي',
      )
      return false
    }
    setPayError('')
    const missing = cart.items.filter((i) => i.kind === 'cup' && !i.sugar)
    if (missing.length) {
      setSugarError(`اختر كمية السكر للمشروبات التالية: ${missing.map((i) => i.name).join('، ')}`)
      return false
    }
    setSugarError('')
    const e = {}
    if (!form.name.trim()) e.name = 'اكتب اسم المستلم'
    if (!/^01\d{9}$/.test(form.phone.trim().replace(/\s/g, ''))) e.phone = 'رقم هاتف مصري صحيح من 11 رقماً'
    if (!form.gov) e.gov = 'اختر المحافظة'
    if (!form.city.trim()) e.city = 'اكتب المدينة او المركز'
    if (form.address.trim().length < 6) e.address = 'اكتب العنوان بالتفصيل'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const confirm = () => {
    if (!validate() || sending) return
    const no = 'TH-' + String(Date.now()).slice(-6)
    setOrderNo(no)
    setSending(true)
    const text = [
      `طلب جديد من ${STORE.name} - ${STORE.latin}`,
      `رقم الطلب: ${no}`,
      '',
      `الاسم: ${form.name}`,
      `الهاتف: ${form.phone}`,
      `المحافظة: ${form.gov}`,
      `المدينة/المركز: ${form.city}`,
      `العنوان: ${form.address}`,
      form.notes ? `ملاحظات: ${form.notes}` : null,
      '',
      'المنتجات:',
      ...cart.items.map(
        (i, n) =>
          `${n + 1}) ${i.name}${lineVariant(i) ? ` — ${lineVariant(i)}` : ''} × ${i.qty} = ${EGP(
            i.unitPrice * i.qty,
          )}`,
      ),
      '',
      payMethod === 'instapay'
        ? `طريقة الدفع: انستا باي — تحويل على ${ipTarget}${ip.holder ? ` (${ip.holder})` : ''}`
        : 'طريقة الدفع: الدفع عند الاستلام / تنسيق مع خدمة العملاء',
      refIsDeposit && needsDeposit ? `العربون المطلوب: ${EGP(depositDue)}` : null,
      refIsDeposit && needsDeposit && remainingDue > 0 ? `المتبقي عند الاستلام: ${EGP(remainingDue)}` : null,
      needsRef
        ? `رقم مرجع ${refIsDeposit ? 'تحويل العربون' : 'التحويل'} (انستا باي): ${transferRef.trim()}`
        : null,
      refIsDeposit && needsDeposit ? 'حالة العربون: بانتظار التحقق' : null,
      '',
      `الاجمالي: ${EGP(total)}`,
      `عدد القطع: ${cart.count}`,
    ]
      .filter(Boolean)
      .join('\n')

    const record = {
      orderNo: no,
      customerName: form.name,
      phone: form.phone,
      gov: form.gov,
      city: form.city,
      address: form.address,
      notes: form.notes,
      items: cart.items.map((i) => ({
        id: i.id,
        name: i.name,
        variant: lineVariant(i),
        sugar: i.sugar || null,
        qty: i.qty,
        unitPrice: i.unitPrice,
        total: i.unitPrice * i.qty,
      })),
      total,
      count: cart.count,
      status: needsDeposit && refIsDeposit ? 'بانتظار العربون' : 'جديد',
      paymentMethod: payMethod === 'instapay' ? 'instapay' : 'cod',
      paymentStatus:
        payMethod === 'instapay'
          ? 'بانتظار التحقق'
          : needsDeposit
            ? 'عربون بانتظار التحقق'
            : 'الدفع عند الاستلام',
      depositDue: refIsDeposit ? depositDue : 0,
      remainingDue: refIsDeposit ? remainingDue : 0,
      depositStatus: needsDeposit && refIsDeposit ? 'بانتظار التحقق' : null,
      depositRef: needsRef && refIsDeposit ? transferRef.trim() : null,
      transferRef: payMethod === 'instapay' ? transferRef.trim() : null,
      account: auth.getCurrentUser()?.email || null,
      placedAt: new Date().toISOString(),
    }

    try {
      share.whatsappOrder({ phone: STORE.whatsapp, text, record, collection: 'orders' })
    } catch {
      /* the order text still opens on WhatsApp */
    }

    setSentText(text)
    setSentTotal(total)
    setSentDeposit(depositDue)
    setSentRemaining(remainingDue)
    setSent(true)
    setSending(false)
    cart.clear()
  }

  if (sent) {
    return (
      <div className="max-w-[1600px] mx-auto w-full px-3 pt-6">
        <div className="card max-w-xl mx-auto p-6 md:p-10 text-center">
          <CheckCircle2 className="w-14 h-14 text-[#067D62] mx-auto mb-3" />
          <h1 className="font-display font-extrabold text-[20px] mb-1">تم تجهيز طلبك</h1>
          <p className="text-[13px] text-neutral-600 leading-6">
            رقم الطلب <b dir="ltr">{orderNo}</b> — اكتمل ارسال التفاصيل الى واتساب خدمة العملاء.
            اذا لم يفتح واتساب تلقايياً اضغط الزر بالاسفل.
          </p>
          {payMethod === 'instapay' ? (
            <div className="mt-4 text-right bg-[#FFF9EF] border border-[#FF9900]/45 rounded-lg p-3">
              <div className="text-[12.5px] font-extrabold mb-1">بانتظار التحقق من تحويل انستا باي</div>
              <div className="text-[11.5px] text-neutral-700 leading-6">
                تم تسجيل طلبك بمبلغ <b>{sentTotal ? EGP(Number(sentTotal)) : ''}</b>. اذا لم تكن حوّلت بعد،
                حوّل المبلغ عبر انستا باي على <b dir="ltr">{ipTarget}</b>
                {ip.holder ? ` باسم ${ip.holder}` : ''} وارسل رقم المرجع{' '}
                <b dir="ltr">{transferRef.trim() || '—'}</b> على واتساب خدمة العملاء.
                <br />
                لا يُعتبر الطلب مدفوعاً قبل مراجعة المتجر للتحويل وتاكيده.
              </div>
            </div>
          ) : sentDeposit > 0 ? (
            <div className="mt-4 text-right bg-[#FFF9EF] border border-[#FF9900]/45 rounded-lg p-3">
              <div className="text-[12.5px] font-extrabold mb-1">بانتظار التحقق من عربون الطلب</div>
              <div className="text-[11.5px] text-neutral-700 leading-6">
                اجمالي الطلب <b>{EGP(Number(sentTotal))}</b> — العربون المقدم المطلوب{' '}
                <b>{EGP(Number(sentDeposit))}</b>.
                <br />
                {ipReady ? (
                  <>
                    اذا لم تكن حوّلت العربون بعد، حوّله عبر انستا باي على <b dir="ltr">{ipTarget}</b>
                    {ip.holder ? ` باسم ${ip.holder}` : ''} وارسل رقم المرجع{' '}
                    <b dir="ltr">{transferRef.trim() || '—'}</b> على واتساب خدمة العملاء.
                  </>
                ) : (
                  'سترسل لك خدمة العملاء بيانات تحويل العربون على واتساب.'
                )}
                <br />
                المتبقي <b>{EGP(Number(sentRemaining))}</b> يُدفع عند الاستلام. الطلب لا يُعتبر مؤكداً قبل مراجعة
                المتجر للعربون وتاكيده.
              </div>
            </div>
          ) : null}
          <div className="flex flex-col sm:flex-row gap-2 justify-center mt-5">
            <button
              onClick={() => share.whatsapp(STORE.whatsapp, sentText)}
              className="btn-yellow rounded-full px-4 py-2.5 text-[13.5px] font-bold flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> ارسال الطلب الى واتساب
            </button>
            <Link
              to="/orders"
              className="border border-neutral-300 rounded-full px-4 py-2.5 text-[13.5px] font-bold text-center"
            >
              متابعة الطلبات
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-[1600px] mx-auto w-full px-3 pt-6 text-center">
        <div className="card max-w-md mx-auto p-8">
          <p className="text-[15px] font-bold mb-2">لا يمكن اتمام الطلب — السلة فارغة</p>
          <Link to="/" className="link-blue text-[13px]">العودة للمتجر</Link>
        </div>
      </div>
    )
  }

  const field = (label, key, props = {}) => (
    <div>
      <label className="text-[12.5px] font-bold block mb-1">{label}</label>
      <input
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        className={`w-full border rounded-md px-3 py-2 text-[13.5px] outline-none focus:border-[#FF9900] ${
          errors[key] ? 'border-[#CC0C39] bg-[#FFF6F7]' : 'border-neutral-300'
        }`}
        {...props}
      />
      {errors[key] ? <p className="text-[11.5px] text-[#CC0C39] mt-1">{errors[key]}</p> : null}
    </div>
  )

  return (
    <div className="max-w-[1600px] mx-auto w-full px-2 md:px-4 pt-3">
      <div className="card px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="font-display font-extrabold text-[20px] md:text-[26px]">اتمام الطلب</h1>
          <p className="text-[12px] text-neutral-600 mt-0.5">
            خطوة واحدة — تُرسل تفاصيل الطلب الى واتساب خدمة العملاء للتاكيد.
          </p>
        </div>
        <Link to="/cart" className="link-blue text-[12.5px] font-bold flex items-center gap-1">
          <ChevronLeft className="w-3.5 h-3.5 rotate-180" /> السلة
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-1 lg:grid-cols-3 gap-3 items-start">
        <div className="lg:col-span-2 space-y-3">
          <div className="card p-4">
            <h2 className="font-display font-extrabold text-[15.5px] mb-3">بيانات التوصيل</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {field('اسم العميل', 'name', { placeholder: 'الاسم بالكامل' })}
              {field('رقم الهاتف', 'phone', { placeholder: '01xxxxxxxxx', dir: 'ltr', inputMode: 'tel' })}
              <div>
                <label className="text-[12.5px] font-bold block mb-1">المحافظة</label>
                <select
                  value={form.gov}
                  onChange={(e) => set('gov', e.target.value)}
                  className={`w-full border rounded-md px-3 py-2 text-[13.5px] bg-white outline-none focus:border-[#FF9900] ${
                    errors.gov ? 'border-[#CC0C39]' : 'border-neutral-300'
                  }`}
                >
                  <option value="">اختر المحافظة</option>
                  {GOVERNORATES.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
                {errors.gov ? <p className="text-[11.5px] text-[#CC0C39] mt-1">{errors.gov}</p> : null}
              </div>
              {field('المدينة / المركز', 'city', { placeholder: 'مثال: كفر الشيخ' })}
              <div className="sm:col-span-2">
                {field('العنوان بالتفصيل', 'address', { placeholder: 'الشارع، رقم العقار، علامة مميزة' })}
              </div>
              <div className="sm:col-span-2">
                <label className="text-[12.5px] font-bold block mb-1">ملاحظات الطلب (اختياري)</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => set('notes', e.target.value)}
                  rows={3}
                  placeholder="مثال: طحن ناعم للتركي، او الاتصال قبل الوصول"
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13.5px] outline-none focus:border-[#FF9900]"
                />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <h2 className="font-display font-extrabold text-[15.5px] mb-3">طريقة الدفع</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPayMethod('cod')
                  setPayError('')
                }}
                className={`text-right rounded-lg border p-3 transition-colors ${
                  payMethod === 'cod' ? 'border-[#FF9900] bg-[#FFF9EF]' : 'border-neutral-300 hover:bg-[#f7f8f8]'
                }`}
              >
                <div className="text-[13px] font-bold flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#C45500]" /> الدفع عند الاستلام
                </div>
                <div className="text-[11.5px] text-neutral-600 mt-0.5 leading-5">
                  {codDeposit > 0
                    ? `عربون ${EGP(codDeposit)} مقدماً، والباقي ${EGP(codRemaining)} عند الاستلام.`
                    : 'تدفع قيمة الطلب كاملة عند الاستلام.'}
                </div>
              </button>
              <button
                type="button"
                disabled={!ipReady}
                onClick={() => ipReady && setPayMethod('instapay')}
                className={`text-right rounded-lg border p-3 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                  payMethod === 'instapay' ? 'border-[#FF9900] bg-[#FFF9EF]' : 'border-neutral-300 hover:bg-[#f7f8f8]'
                }`}
              >
                <div className="text-[13px] font-bold flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-[#5B2D90]" /> انستا باي <span dir="ltr" className="text-[11px] text-neutral-500 font-normal">InstaPay</span>
                </div>
                <div className="text-[11.5px] text-neutral-600 mt-0.5 leading-5">
                  {ipReady
                    ? 'تحويل فوري من تطبيق انستا باي على حساب المتجر ثم كتابة رقم المرجع.'
                    : 'غير متاح حالياً — بانتظار اضافة المتجر لبيانات حسابه.'}
                </div>
              </button>
            </div>

            {(payMethod === 'instapay' || needsDeposit) && !ipReady ? (
              <div className="mt-3 bg-[#FFF9EF] border border-[#FF9900]/45 rounded-lg px-3 py-2 text-[11.5px] font-bold leading-5">
                هذا الطلب يحتاج عربون {EGP(depositDue)} — سترسل لك خدمة العملاء بيانات التحويل على واتساب
                بعد ارسال الطلب، والباقي {EGP(remainingDue)} عند الاستلام.
              </div>
            ) : payMethod === 'instapay' || needsDeposit ? (
              <div className="mt-3 border border-[#5B2D90]/25 bg-[#F7F2FC] rounded-lg p-3">
                <div className="text-[11.5px] font-bold text-[#5B2D90] mb-1.5">
                  {refIsDeposit ? 'حوّل العربون المقدم عبر انستا باي على حساب المتجر' : 'حوّل مبلغ الطلب عبر انستا باي على حساب المتجر'}
                </div>
                <div className="space-y-1.5">
                  {[
                    { tag: 'address', label: 'عنوان الدفع', val: String(ip.address || '').trim() },
                    { tag: 'phone', label: 'رقم الموبايل', val: String(ip.phone || '').trim() },
                  ]
                    .filter((r) => r.val)
                    .map((r) => (
                      <div
                        key={r.tag}
                        className="flex items-center justify-between gap-2 bg-white border border-neutral-300 rounded-md px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[10.5px] text-neutral-500">{r.label}</div>
                          <div dir="ltr" className="font-display font-extrabold tracking-wide text-[16px] truncate text-right">
                            {r.val}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copy(r.val, r.tag)}
                          className="link-blue text-[12px] font-bold shrink-0"
                        >
                          {copied === r.tag ? 'تم النسخ' : 'نسخ'}
                        </button>
                      </div>
                    ))}
                </div>
                {/^https:\/\//i.test(String(ip.link || '')) ? (
                  <a
                    href={ip.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-bold text-[#5B2D90] border border-[#5B2D90]/30 bg-white rounded-full px-3 py-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> افتح رابط الدفع في انستا باي
                  </a>
                ) : null}
                <div className="text-[11.5px] text-neutral-700 mt-2 leading-5">
                  المبلغ المطلوب <b>{EGP(depositDue)}</b>
                  {refIsDeposit ? (
                    <>
                      {' '}— والباقي <b>{EGP(remainingDue)}</b> يُدفع عند الاستلام
                    </>
                  ) : null}
                  {ip.holder ? ` — باسم ${ip.holder}` : ''}. افتح تطبيق انستا باي، اختر ارسال اموال،
                  وبعد اتمام التحويل اكتب رقم المرجع بالاسفل.
                </div>
                <label className="text-[12.5px] font-bold block mb-1 mt-3">
                  {refIsDeposit ? 'رقم مرجع تحويل العربون' : 'رقم مرجع التحويل'}{' '}
                  <span className="text-[#CC0C39]">*</span>
                </label>
                <input
                  value={transferRef}
                  onChange={(e) => {
                    setTransferRef(e.target.value)
                    setPayError('')
                  }}
                  dir="ltr"
                  inputMode="numeric"
                  placeholder="Reference number"
                  className={`w-full border rounded-md px-3 py-2 text-[13.5px] outline-none focus:border-[#FF9900] ${
                    payError ? 'border-[#CC0C39] bg-white' : 'border-neutral-300'
                  }`}
                />
                <p className="text-[11px] text-neutral-600 mt-1.5 leading-5">
                  {refIsDeposit
                    ? 'الطلب لا يُعتبر مؤكداً قبل مراجعة المتجر للعربون وتاكيد وصول المبلغ. اذا لم يصل المبلغ يتم الغاء الطلب وابلاغك.'
                    : 'الطلب لا يُسجل مدفوعاً تلقائياً: المتجر يراجع التحويل ويؤكده. اذا لم يصل المبلغ يتم الغاء الطلب وابلاغك.'}
                </p>
              </div>
            ) : depositEnabled ? (
              <div className="mt-3 bg-[#E7F6EF] border border-[#067D62]/30 text-[#067D62] rounded-lg px-3 py-2 text-[11.5px] font-bold leading-5">
                طلبك أقل من {EGP(threshold)} — لا يحتاج عربوناً مقدماً، تدفع قيمة الطلب كاملة عند الاستلام.
              </div>
            ) : (
              <div className="mt-3 bg-[#f7f8f8] border border-neutral-300 text-neutral-700 rounded-lg px-3 py-2 text-[11.5px] font-bold leading-5">
                الدفع عند الاستلام: تدفع قيمة الطلب كاملة عند وصوله.
              </div>
            )}

            {payError ? (
              <div className="mt-2 text-[11.5px] font-bold text-[#CC0C39] bg-white border border-[#CC0C39]/30 rounded-md px-3 py-2">
                {payError}
              </div>
            ) : null}
          </div>

          <div className="card p-4">
            <h2 className="font-display font-extrabold text-[15.5px] mb-2">مراجعة المنتجات</h2>
            <div className="divide-y divide-neutral-200">
              {cart.items.map((i) => (
                <div key={i.key} className="py-2.5 flex items-center gap-3">
                  <div className="w-14 h-14 rounded-md overflow-hidden bg-white border border-neutral-100 shrink-0">
                    <ProductImage image={i.image} name={i.name} crop={i.crop || drinkCropById(i.id)} contain={isBagImage(i.image)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-bold truncate">{i.name}</div>
                    <div className="text-[11.5px] text-neutral-600">
                      {lineVariant(i) ? `${lineVariant(i)} — ` : ''}الكمية {i.qty}
                    </div>
                    {i.kind === 'cup' ? (
                      <div className="mt-1.5">
                        <div className="text-[11px] font-bold mb-1">
                          كمية السكر <span className="text-[#CC0C39]">*</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {SUGAR_OPTIONS.map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => {
                                cart.setSugar(i.key, s)
                                setSugarError('')
                              }}
                              className={`px-2.5 py-1 rounded-full border text-[11.5px] font-bold ${
                                i.sugar === s
                                  ? 'border-[#FF9900] bg-[#FFF9EF] text-[#0F1111]'
                                  : 'border-neutral-300 text-neutral-700'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                  <div className="text-[13px] font-bold text-[#B12704]">{EGP(i.unitPrice * i.qty)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-4 lg:sticky lg:top-3">
          <h2 className="font-display font-extrabold text-[16px] mb-3">الملخص</h2>
          <div className="space-y-1.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-neutral-600">عدد القطع</span>
              <span>{cart.count}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">المجموع</span>
              <span>{EGP(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 mt-2 text-[15px] font-extrabold">
              <span>الاجمالي</span>
              <span className="text-[#B12704]">{EGP(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">
                {refIsDeposit && depositDue > 0 ? 'العربون المقدم المطلوب' : 'المدفوع مقدماً'}
              </span>
              <span className={depositDue > 0 ? 'font-bold text-[#B12704]' : ''}>{EGP(depositDue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">المتبقي عند الاستلام</span>
              <span className="font-bold">{EGP(remainingDue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">حالة العربون</span>
              <span className="text-[11.5px] font-bold">
                {depositDue > 0 ? 'بانتظار الدفع والتحقق' : 'لا يحتاج عربوناً'}
              </span>
            </div>
          </div>
          {needsRef ? (
            <div className="mt-2 text-[11.5px] text-neutral-800 bg-[#FFF9EF] border border-[#FF9900]/45 rounded-md px-3 py-2 leading-5">
              حوّل <b>{EGP(depositDue)}</b> عبر انستا باي على <b dir="ltr">{ipTarget}</b> ثم اكتب رقم
              المرجع في خانة طريقة الدفع.
            </div>
          ) : null}
          {sugarError ? (
            <div className="mt-3 text-[11.5px] font-bold text-[#CC0C39] bg-[#FFF6F7] border border-[#CC0C39]/30 rounded-md px-3 py-2 leading-5">
              {sugarError}
            </div>
          ) : null}
          <button
            onClick={confirm}
            disabled={sending}
            className="btn-orange w-full mt-3 rounded-full py-3 text-[14px] font-bold flex items-center justify-center gap-2 disabled:opacity-70"
          >
            <MessageCircle className="w-4 h-4" />{' '}
            {payMethod === 'instapay' ? 'تاكيد الطلب وارسال اثبات التحويل' : 'تاكيد الطلب وارساله واتساب'}
          </button>
          <div className="flex items-start gap-1.5 text-[11.5px] text-neutral-600 mt-3">
            <ShieldCheck className="w-4 h-4 text-[#067D62] shrink-0 mt-0.5" />
            <span>
              سيُفتح واتساب على رقم خدمة العملاء {STORE.phone} مع تفاصيل طلبك، وتُحفظ نسخة في «طلباتي».
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
