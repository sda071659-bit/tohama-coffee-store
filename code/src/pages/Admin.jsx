import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronLeft,
  Coins,
  Eye,
  EyeOff,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LogIn,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Trash2,
  Upload,
  Wallet,
  X,
  XCircle,
} from 'lucide-react'
import { auth } from '../lib/auth'
import { db } from '../lib/db'
import { storage } from '../lib/storage'
import { hasSupabaseConfig } from '../lib/supabaseClient'
import { useLiveShared } from '../lib/useLive'
import { useCatalog } from '../hooks/useCatalog'
import { share } from '../lib/share'
import {
  CHECKOUT_DEFAULTS,
  EGP,
  INSTAPAY_EMPTY,
  STORE,
  deH,
  depositFor,
  fixSugar,
  instapayReady,
  isBagImage,
  payMethodLabel,
} from '../seed'
import ProductImage from '../components/ProductImage'

const TABS = [
  { id: 'products', label: 'المنتجات', icon: Package },
  { id: 'categories', label: 'الأقسام', icon: Layers },
  { id: 'orders', label: 'الطلبات', icon: ShoppingBag },
  { id: 'payments', label: 'تحويلات انستا باي', icon: Wallet },
  { id: 'deposit', label: 'العربون', icon: Coins },
  { id: 'banner', label: 'البانر', icon: ImageIcon },
]

const STATUSES = ['جديد', 'بانتظار العربون', 'تم التاكيد', 'قيد التجهيز', 'تم التسليم', 'ملغي']

const BADGES = [
  { id: '', label: 'بدون شارة' },
  { id: 'best', label: 'الأكثر مبيعاً' },
  { id: 'featured', label: 'مميز' },
  { id: 'new', label: 'جديد' },
]

const PRICING_MODES = [
  { id: 'piece', label: 'سعر بالقطعة' },
  { id: 'kg', label: 'بالوزن / الكيلو' },
  { id: 'cup', label: 'مشروب (حجم D / S)' },
]

const blankProduct = {
  id: null,
  name: '',
  cat: 'beans',
  group: '',
  pricingMode: 'piece',
  perKg: '',
  spicedPerKg: '',
  priceD: '',
  priceS: '',
  price: '',
  image: '',
  crop: null,
  desc: '',
  badge: '',
  visible: true,
}

const inferPricingMode = (p) => {
  if (p?.perKg !== null && p?.perKg !== undefined && p?.perKg !== '') return 'kg'
  if (p?.priceD !== null && p?.priceD !== undefined && p?.priceD !== '') return 'cup'
  return 'piece'
}

const priceSummary = (p) => {
  if (p.perKg) return `كيلو ${EGP(p.perKg)}${p.spicedPerKg ? ` / محوج ${EGP(p.spicedPerKg)}` : ''}`
  if (p.priceD) return `D ${EGP(p.priceD)}${p.priceS ? ` / S ${EGP(p.priceS)}` : ''}`
  return EGP(p.price)
}

const IS_ADMIN_STANDALONE = import.meta.env.VITE_APP_MODE === 'admin'
const STORE_URL = String(
  import.meta.env.VITE_STORE_URL || 'https://sda071659-bit.github.io/tohama-coffee-store/',
)
  .trim()
  .replace(/\/+$/, '')

function StoreLink({ to = '/', className = '', children }) {
  if (IS_ADMIN_STANDALONE) {
    const href = to === '/' ? `${STORE_URL}/` : `${STORE_URL}/#${to}`
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    )
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  )
}

export default function Admin() {
  const configured = hasSupabaseConfig()
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState(() => auth.getCurrentUser())
  const [isOwner, setIsOwner] = useState(() => auth.isAppOwner())

  // Owner login state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [loginErr, setLoginErr] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  useEffect(() => {
    const unsub = auth.onAuthChange((u) => {
      setUser(u)
      setIsOwner(!!u?.isAdmin && !!auth.isAppOwner())
      setReady(true)
    })
    return unsub
  }, [])

  const handleOwnerLogin = async (e) => {
    e.preventDefault()
    if (loggingIn) return
    setLoginErr('')
    setLoggingIn(true)
    try {
      const signed = await auth.signInWithPassword(loginEmail, loginPass)
      if (!signed?.isAdmin) {
        setLoginErr('تم تسجيل الدخول، ولكن هذا الحساب ليس مسجلاً كأدمن في قاعدة البيانات.')
      } else {
        setLoginPass('')
      }
    } catch (err) {
      const m = err?.message || ''
      setLoginErr(
        m.includes('Invalid login')
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
          : m || 'تعذّر تسجيل الدخول',
      )
    } finally {
      setLoggingIn(false)
    }
  }

  if (!ready) {
    return (
      <div className="max-w-[1200px] mx-auto px-3 py-10 text-center text-[13px] text-neutral-500">
        جارٍ التحقق من صلاحيات الدخول…
      </div>
    )
  }

  if (!configured) {
    return (
      <div className="max-w-[1200px] mx-auto w-full px-3 md:px-4 pt-6" dir="rtl">
        <div className="card max-w-xl mx-auto p-6 md:p-8 text-center">
          <ShieldAlert className="w-12 h-12 text-[#FF9900] mx-auto mb-3" />
          <h1 className="font-display font-extrabold text-[20px] mb-2">لوحة تحكم {STORE.name}</h1>
          <p className="text-[13px] text-neutral-700 leading-6 mb-4">
            تم تجهيز لوحة التحكم وملفات قاعدة البيانات محلياً بنجاح. لتفعيل تسجيل الدخول وحفظ
            المنتجات والصور في قاعدة البيانات الدائمة، يجب ربط مشروع Supabase بإضافة
            <span dir="ltr" className="font-mono mx-1 px-1.5 py-0.5 bg-neutral-100 rounded text-[12px]">
              VITE_SUPABASE_URL
            </span>
            و
            <span dir="ltr" className="font-mono mx-1 px-1.5 py-0.5 bg-neutral-100 rounded text-[12px]">
              VITE_SUPABASE_ANON_KEY
            </span>
            في ملف <span dir="ltr" className="font-mono">code/.env</span>.
          </p>
          <StoreLink to="/" className="btn-orange inline-flex items-center justify-center rounded-full px-6 py-2.5 text-[13.5px] font-bold">
            العودة إلى المتجر
          </StoreLink>
        </div>
      </div>
    )
  }

  if (!user || !isOwner) {
    return (
      <div className="max-w-[1200px] mx-auto w-full px-3 md:px-4 pt-6" dir="rtl">
        <div className="card max-w-md mx-auto p-6 md:p-8">
          <div className="text-center mb-5">
            <div className="w-12 h-12 rounded-full bg-[#FFF3E0] grid place-items-center mx-auto mb-3">
              <LogIn className="w-6 h-6 text-[#C45500]" />
            </div>
            <h1 className="font-display font-extrabold text-[20px] mb-1">لوحة تحكم صاحب المتجر</h1>
            <p className="text-[12.5px] text-neutral-600 leading-6">
              الدخول مقتصر على حساب مالك المتجر فقط، ويتم التحقق من الصلاحية من قاعدة البيانات.
            </p>
          </div>

          {user && !isOwner ? (
            <div className="mb-4 bg-[#FDECEF] border border-[#CC0C39]/30 rounded-lg p-3.5 text-[12.5px] text-[#CC0C39]">
              <div className="font-bold mb-1">غير مصرح لك بالوصول إلى لوحة الإدارة</div>
              <div className="text-neutral-700 mb-2">
                الحساب المسجل حالياً (<span dir="ltr">{user.email}</span>) ليس ضمن حسابات الإدارة في قاعدة البيانات.
              </div>
              <button
                onClick={() => auth.signOut()}
                className="border border-[#CC0C39]/40 bg-white text-[#CC0C39] rounded-full px-3.5 py-1.5 text-[12px] font-bold flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> تسجيل الخروج والدخول بحساب المالك
              </button>
            </div>
          ) : (
            <form onSubmit={handleOwnerLogin} className="space-y-3">
              <div>
                <label className="text-[12px] font-bold block mb-1">البريد الإلكتروني للأدمن</label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full border border-neutral-300 rounded-md px-3 py-2.5 text-[13.5px] outline-none focus:border-[#FF9900]"
                />
              </div>
              <div>
                <label className="text-[12px] font-bold block mb-1">كلمة المرور</label>
                <input
                  type="password"
                  dir="ltr"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-neutral-300 rounded-md px-3 py-2.5 text-[13.5px] outline-none focus:border-[#FF9900]"
                />
              </div>
              {loginErr ? (
                <div className="text-[12px] font-bold text-[#CC0C39] bg-[#FDECEF] border border-[#CC0C39]/25 rounded-md px-3 py-2">
                  {loginErr}
                </div>
              ) : null}
              <button
                type="submit"
                disabled={loggingIn}
                className="btn-orange w-full rounded-full py-2.5 text-[14px] font-bold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                {loggingIn ? 'جارٍ تسجيل الدخول…' : 'دخول لوحة التحكم'}
              </button>
            </form>
          )}

          <StoreLink to="/" className="link-blue text-[12.5px] font-bold block text-center mt-4">
            العودة إلى المتجر
          </StoreLink>
        </div>
      </div>
    )
  }

  return <AdminDashboard user={user} />
}

function AdminDashboard({ user }) {

  const [tab, setTab] = useState('products')
  const { allProducts: products, allCategories: categories, categories: visibleCategories } = useCatalog()
  const { data: orders } = useLiveShared('orders', { order: '-createdAt' })
  const { data: bannerRows } = useLiveShared('banners')
  const { data: settingsRows } = useLiveShared('settings')

  // Product filters & modals
  const [q, setQ] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [visFilter, setVisFilter] = useState('all') // all | visible | hidden
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const productFileRef = useRef(null)
  const bannerFileRef = useRef(null)

  // Category state
  const [newCat, setNewCat] = useState({ name: '', blurb: '' })
  const [catEdits, setCatEdits] = useState({})
  const [savingCatId, setSavingCatId] = useState('')

  // Orders filter
  const [orderQ, setOrderQ] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')

  // Banner & Settings
  const [banner, setBanner] = useState(null)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [notice, setNotice] = useState({ text: '', tone: 'ok' })
  const [deposit, setDeposit] = useState({
    threshold: CHECKOUT_DEFAULTS.depositThreshold,
    type: 'percent',
    value: '',
  })
  const [instapay, setInstapay] = useState(INSTAPAY_EMPTY)

  const savedInstapay = useMemo(
    () => ({ ...INSTAPAY_EMPTY, ...((settingsRows || []).find((r) => r && r.id === 'instapay') || {}) }),
    [settingsRows],
  )

  useEffect(() => {
    setInstapay({
      address: savedInstapay.address || '',
      phone: savedInstapay.phone || '',
      holder: savedInstapay.holder || '',
      link: savedInstapay.link || '',
    })
  }, [savedInstapay])

  useEffect(() => {
    const row = (settingsRows || []).find((r) => r && r.id === 'checkout')
    if (row) {
      setDeposit({
        threshold: row.depositThreshold ?? CHECKOUT_DEFAULTS.depositThreshold,
        type: row.depositType === 'fixed' ? 'fixed' : 'percent',
        value: row.depositValue ?? '',
      })
    }
  }, [settingsRows])

  const toast = (text, tone = 'ok') => {
    setNotice({ text, tone })
    setTimeout(() => setNotice({ text: '', tone: 'ok' }), 3200)
  }

  // Stats
  const stats = useMemo(() => {
    const visibleProds = products.filter((p) => p.visible !== false).length
    const hiddenProds = products.length - visibleProds
    const openOrders = (orders || []).filter(
      (o) => !['تم التسليم', 'ملغي'].includes(deH(o.status || 'جديد')),
    ).length
    return {
      totalProducts: products.length,
      visibleProds,
      hiddenProds,
      totalCategories: categories.length,
      visibleCategories: visibleCategories.length,
      totalOrders: (orders || []).length,
      openOrders,
    }
  }, [products, categories, visibleCategories, orders])

  const filteredProducts = useMemo(() => {
    const term = deH(q.trim()).toLowerCase()
    return products.filter((p) => {
      if (catFilter !== 'all' && p.cat !== catFilter) return false
      if (visFilter === 'visible' && p.visible === false) return false
      if (visFilter === 'hidden' && p.visible !== false) return false
      if (!term) return true
      const hay = deH(`${p.name || ''} ${p.group || ''} ${p.cat || ''}`).toLowerCase()
      return hay.includes(term)
    })
  }, [products, q, catFilter, visFilter])

  const filteredOrders = useMemo(() => {
    const term = orderQ.trim().toLowerCase()
    return (orders || []).filter((o) => {
      const st = deH(o.status) || 'جديد'
      if (orderStatusFilter !== 'all' && st !== orderStatusFilter) return false
      if (!term) return true
      return `${o.orderNo || ''} ${o.customerName || ''} ${o.phone || ''} ${o.gov || ''}`
        .toLowerCase()
        .includes(term)
    })
  }, [orders, orderQ, orderStatusFilter])

  // Upload image from computer/phone to Supabase Storage
  const handleProductImageUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !editing) return
    setUploadingImg(true)
    try {
      const { url } = await storage.upload(file, 'products')
      setEditing((prev) => (prev ? { ...prev, image: url } : prev))
      toast('تم رفع الصورة بنجاح — اضغط «حفظ المنتج» لتثبيتها')
    } catch (err) {
      toast(err?.message || 'تعذّر رفع الصورة', 'err')
    } finally {
      setUploadingImg(false)
    }
  }

  const handleBannerImageUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !banner) return
    setUploadingBanner(true)
    try {
      const { url } = await storage.upload(file, 'banners')
      setBanner((prev) => (prev ? { ...prev, image: url } : prev))
      toast('تم رفع صورة البانر — اضغط «حفظ البانر» للنشر')
    } catch (err) {
      toast(err?.message || 'تعذّر رفع صورة البانر', 'err')
    } finally {
      setUploadingBanner(false)
    }
  }

  const openEditProduct = (p) => {
    setEditing({
      ...blankProduct,
      ...p,
      pricingMode: inferPricingMode(p),
      perKg: p.perKg ?? '',
      spicedPerKg: p.spicedPerKg ?? '',
      priceD: p.priceD ?? '',
      priceS: p.priceS ?? '',
      price: p.price ?? '',
      desc: p.desc || '',
      badge: p.badge || '',
      visible: p.visible !== false,
    })
  }

  const saveProduct = async () => {
    if (!editing || !editing.name.trim() || saving) return
    const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v))
    const mode = editing.pricingMode || 'piece'

    if (mode === 'kg' && !(num(editing.perKg) > 0)) {
      toast('اكتب سعر الكيلو بشكل صحيح', 'err')
      return
    }
    if (mode === 'cup' && !(num(editing.priceD) > 0)) {
      toast('اكتب سعر الحجم D بشكل صحيح', 'err')
      return
    }
    if (mode === 'piece' && !(num(editing.price) > 0)) {
      toast('اكتب سعر القطعة بشكل صحيح', 'err')
      return
    }

    setSaving(true)
    const imgUrl = (editing.image || '').trim()
    const selectedCat = categories.find((c) => c.id === editing.cat)
    const data = {
      name: editing.name.trim(),
      cat: editing.cat,
      group: (editing.group || '').trim() || selectedCat?.name || '',
      image: imgUrl,
      desc: (editing.desc || '').trim() || null,
      badge: editing.badge || null,
      visible: editing.visible !== false,
      perKg: mode === 'kg' ? num(editing.perKg) : null,
      spicedPerKg: mode === 'kg' ? num(editing.spicedPerKg) : null,
      priceD: mode === 'cup' ? num(editing.priceD) : null,
      priceS: mode === 'cup' ? num(editing.priceS) : null,
      price: mode === 'piece' ? num(editing.price) : null,
      unit: mode === 'kg' ? 'kg' : mode === 'cup' ? 'cup' : 'piece',
      fit: isBagImage(imgUrl) && imgUrl !== '' ? 'contain' : null,
    }

    try {
      if (editing.id) {
        await db.updateShared('products', editing.id, data)
        toast('تم تحديث المنتج وظهوره في المتجر فوراً')
      } else {
        const id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`
        await db.insertShared('products', data, id)
        toast('تم إضافة المنتج الجديد بنجاح')
      }
      setEditing(null)
    } catch (err) {
      toast(err?.message || 'تعذّر الحفظ — تأكد من تسجيل الدخول كمالك المتجر', 'err')
    } finally {
      setSaving(false)
    }
  }

  const executeDeleteProduct = async () => {
    if (!confirmDelete) return
    const p = confirmDelete
    try {
      await db.deleteShared('products', p.id)
      if (p.image) void storage.removeByUrl(p.image)
      setConfirmDelete(null)
      toast(`تم حذف «${p.name}»`)
    } catch (err) {
      toast(err?.message || 'تعذّر حذف المنتج', 'err')
    }
  }

  const toggleVisible = async (p) => {
    try {
      const next = p.visible === false
      await db.updateShared('products', p.id, { visible: next })
      toast(next ? `تم إظهار «${p.name}» في المتجر` : `تم إخفاء «${p.name}» من المتجر`)
    } catch {
      toast('تعذّر تحديث حالة الظهور', 'err')
    }
  }

  const addCategory = async () => {
    if (!newCat.name.trim()) {
      toast('اكتب اسم القسم أولاً', 'err')
      return
    }
    const id = `c-${Date.now().toString(36)}`
    const maxOrder = categories.reduce((m, c) => Math.max(m, Number(c.order) || 0), 0)
    try {
      await db.insertShared(
        'categories',
        {
          name: newCat.name.trim(),
          blurb: newCat.blurb.trim(),
          order: maxOrder + 1,
          visible: true,
        },
        id,
      )
      setNewCat({ name: '', blurb: '' })
      toast('تم إضافة القسم الجديد بنجاح')
    } catch {
      toast('تعذّر إضافة القسم', 'err')
    }
  }

  const saveCategory = async (c, patch) => {
    setSavingCatId(c.id)
    try {
      await db.updateShared('categories', c.id, patch)
      toast('تم حفظ تعديل القسم')
    } catch {
      toast('تعذّر حفظ القسم', 'err')
    } finally {
      setSavingCatId('')
    }
  }

  const toggleCategoryVisible = async (c) => {
    const next = c.visible === false
    await saveCategory(c, { visible: next })
  }

  const moveCategory = async (index, dir) => {
    const targetIdx = index + dir
    if (targetIdx < 0 || targetIdx >= categories.length) return
    const reordered = categories.slice()
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIdx, 0, moved)
    try {
      await Promise.all(
        reordered.map((cat, idx) =>
          Number(cat.order) !== idx + 1
            ? db.updateShared('categories', cat.id, { order: idx + 1 })
            : Promise.resolve(),
        ),
      )
      toast('تم تحديث ترتيب الأقسام')
    } catch {
      toast('تعذّر إعادة ترتيب الأقسام', 'err')
    }
  }

  const saveBanner = async () => {
    try {
      await db.upsertShared('banners', banner, 'home')
      toast('تم حفظ البانر الرئيسي')
    } catch {
      toast('تعذّر حفظ البانر', 'err')
    }
  }

  const setStatus = async (o, status) => {
    try {
      await db.updateShared('orders', o.id, { status })
      toast('تم تحديث حالة الطلب')
    } catch {
      toast('تعذّر تحديث الحالة', 'err')
    }
  }

  const payments = useMemo(
    () => (orders || []).filter((o) => o.paymentMethod === 'instapay' || o.paymentMethod === 'vodafone'),
    [orders],
  )
  const pendingPayments = payments.filter(
    (o) => (o.paymentStatus || 'بانتظار التحقق') === 'بانتظار التحقق',
  )

  const depositOrders = useMemo(
    () => (orders || []).filter((o) => Number(o.depositDue) > 0),
    [orders],
  )
  const pendingDeposits = depositOrders.filter(
    (o) => (o.depositStatus || 'بانتظار التحقق') === 'بانتظار التحقق',
  )

  const markPaid = async (o) => {
    if (!window.confirm(`تأكيد وصول مبلغ ${EGP(o.total)} للطلب ${o.orderNo || ''}؟`)) return
    try {
      await db.updateShared('orders', o.id, {
        paymentStatus: 'تم التحقق',
        status: 'تم التاكيد',
        verifiedAt: new Date().toISOString(),
        verifiedBy: auth.getCurrentUser()?.email || 'owner',
      })
      toast('تم تأكيد التحويل — الطلب مسجل مدفوعاً')
    } catch {
      toast('تعذّر تأكيد التحويل', 'err')
    }
  }

  const rejectPay = async (o) => {
    const reason = window.prompt('سبب رفض التحويل (اختياري)')
    if (reason === null) return
    try {
      await db.updateShared('orders', o.id, {
        paymentStatus: 'مرفوض',
        status: 'ملغي',
        rejectReason: reason.trim() || 'لم يتم التحقق من وصول المبلغ',
        verifiedAt: new Date().toISOString(),
      })
      toast('تم رفض التحويل وإلغاء الطلب')
    } catch {
      toast('تعذّر رفض التحويل', 'err')
    }
  }

  const saveInstapay = async () => {
    const data = {
      address: instapay.address.trim(),
      phone: instapay.phone.trim().replace(/\s/g, ''),
      holder: instapay.holder.trim(),
      link: instapay.link.trim(),
    }
    if (data.phone && !/^01\d{9}$/.test(data.phone)) {
      toast('رقم الموبايل المرتبط بانستا باي يجب أن يكون 11 رقماً يبدأ بـ 01', 'err')
      return
    }
    if (data.link && !/^https:\/\//i.test(data.link)) {
      toast('رابط الدفع يجب أن يبدأ بـ https://', 'err')
      return
    }
    try {
      await db.upsertShared('settings', { ...data, updatedAt: new Date().toISOString() }, 'instapay')
      toast('تم حفظ بيانات انستا باي — تظهر للعملاء فوراً')
    } catch {
      toast('تعذّر الحفظ — تأكد من تسجيل الدخول كمالك المتجر', 'err')
    }
  }

  const saveDeposit = async () => {
    const value = Number(deposit.value)
    const threshold = Number(deposit.threshold)
    if (deposit.value !== '' && (!Number.isFinite(value) || value < 0)) {
      toast('قيمة العربون غير صحيحة', 'err')
      return
    }
    if (deposit.type === 'percent' && value > 100) {
      toast('النسبة لا تتجاوز 100%', 'err')
      return
    }
    try {
      await db.upsertShared(
        'settings',
        {
          depositThreshold: Number.isFinite(threshold) && threshold >= 0 ? threshold : 0,
          depositType: deposit.type === 'fixed' ? 'fixed' : 'percent',
          depositValue: Number.isFinite(value) && value > 0 ? value : 0,
          updatedAt: new Date().toISOString(),
        },
        'checkout',
      )
      toast('تم حفظ إعدادات العربون — تُطبق على الطلبات الجديدة فوراً')
    } catch {
      toast('تعذّر حفظ إعدادات العربون', 'err')
    }
  }

  const verifyDeposit = async (o) => {
    if (!window.confirm(`تأكيد استلام عربون ${EGP(o.depositDue)} للطلب ${o.orderNo || ''}؟`)) return
    try {
      await db.updateShared('orders', o.id, {
        depositStatus: 'تم التحقق',
        status: 'تم التاكيد',
        paymentStatus: `عربون مدفوع — الباقي ${EGP(o.remainingDue ?? Math.max(0, Number(o.total) - Number(o.depositDue)))} عند الاستلام`,
        depositVerifiedAt: new Date().toISOString(),
        depositVerifiedBy: auth.getCurrentUser()?.email || 'owner',
      })
      toast('تم تأكيد العربون — الطلب مؤكد')
    } catch {
      toast('تعذّر تأكيد العربون', 'err')
    }
  }

  const rejectDeposit = async (o) => {
    const reason = window.prompt('سبب عدم تأكيد العربون (اختياري)')
    if (reason === null) return
    try {
      await db.updateShared('orders', o.id, {
        depositStatus: 'مرفوض',
        status: 'ملغي',
        depositRejectReason: reason.trim() || 'لم يتم التحقق من وصول العربون',
        depositVerifiedAt: new Date().toISOString(),
      })
      toast('تم رفض العربون وإلغاء الطلب')
    } catch {
      toast('تعذّر رفض العربون', 'err')
    }
  }

  useEffect(() => {
    const b = (bannerRows || []).find((x) => x.id === 'home')
    setBanner(
      b || {
        title: 'بن تهامة — اسم لها تاريخ',
        subtitle: 'منذ 1999 — توليفات محمصة طازجة وأدوات تحضير ومشروبات.',
        image: '/store-images/hero-banner.webp',
        cta: 'تسوّق التوليفات الآن',
      },
    )
  }, [bannerRows])

  return (
    <div className="max-w-[1400px] mx-auto w-full px-2 md:px-4 pt-3 pb-8" dir="rtl">
      {/* Header */}
      <div className="card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-[20px] md:text-[26px]">لوحة تحكم {STORE.name}</h1>
          <p className="text-[12px] text-neutral-600 mt-0.5">
            تُحفظ جميع التعديلات في قاعدة البيانات الدائمة وتظهر في المتجر فوراً.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-[12px] text-neutral-500" dir="ltr">
            {user?.email}
          </span>
          <StoreLink to="/" className="border border-neutral-300 rounded-full px-3 py-1.5 text-[12px] font-bold hover:bg-neutral-50">
            معاينة المتجر
          </StoreLink>
          <button
            onClick={() => auth.signOut()}
            className="border border-neutral-300 rounded-full px-3 py-1.5 text-[12px] font-bold text-[#CC0C39] hover:bg-[#FDECEF] flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" /> خروج
          </button>
        </div>
      </div>

      {/* Store Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 mt-3">
        <button
          type="button"
          onClick={() => setTab('products')}
          className="card p-3 text-right hover:border-[#FF9900] border border-transparent transition-colors"
        >
          <div className="flex items-center justify-between text-neutral-500 text-[11.5px] font-bold">
            <span>المنتجات</span>
            <Package className="w-4 h-4 text-[#C45500]" />
          </div>
          <div className="font-display font-extrabold text-[22px] mt-1">{stats.totalProducts}</div>
          <div className="text-[11px] text-neutral-500">
            {stats.visibleProds} ظاهر · {stats.hiddenProds} مخفي
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTab('categories')}
          className="card p-3 text-right hover:border-[#FF9900] border border-transparent transition-colors"
        >
          <div className="flex items-center justify-between text-neutral-500 text-[11.5px] font-bold">
            <span>الأقسام</span>
            <FolderTree className="w-4 h-4 text-[#C45500]" />
          </div>
          <div className="font-display font-extrabold text-[22px] mt-1">{stats.totalCategories}</div>
          <div className="text-[11px] text-neutral-500">
            {stats.visibleCategories} ظاهر في الشريط
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTab('orders')}
          className="card p-3 text-right hover:border-[#FF9900] border border-transparent transition-colors"
        >
          <div className="flex items-center justify-between text-neutral-500 text-[11.5px] font-bold">
            <span>الطلبات</span>
            <ShoppingBag className="w-4 h-4 text-[#C45500]" />
          </div>
          <div className="font-display font-extrabold text-[22px] mt-1">{stats.totalOrders}</div>
          <div className="text-[11px] text-neutral-500">{stats.openOrders} قيد المتابعة</div>
        </button>

        <button
          type="button"
          onClick={() => setTab('payments')}
          className="card p-3 text-right hover:border-[#FF9900] border border-transparent transition-colors"
        >
          <div className="flex items-center justify-between text-neutral-500 text-[11.5px] font-bold">
            <span>بانتظار التأكيد</span>
            <Wallet className="w-4 h-4 text-[#C45500]" />
          </div>
          <div className="font-display font-extrabold text-[22px] mt-1">
            {pendingPayments.length + pendingDeposits.length}
          </div>
          <div className="text-[11px] text-neutral-500">
            {pendingPayments.length} تحويل · {pendingDeposits.length} عربون
          </div>
        </button>
      </div>

      {/* Tabs */}
      <div className="card mt-3 p-1.5 flex gap-1 overflow-x-auto no-scrollbar">
        {TABS.map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-md text-[12.5px] font-bold whitespace-nowrap ${
                tab === t.id ? 'bg-[#232F3E] text-white' : 'text-neutral-700 hover:bg-[#f3f4f5]'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          )
        })}
      </div>

      {notice.text ? (
        <div
          className={`mt-3 text-[12.5px] font-bold px-3 py-2 rounded-md border ${
            notice.tone === 'err'
              ? 'bg-[#FDECEF] border-[#CC0C39]/30 text-[#CC0C39]'
              : 'bg-[#E7F6EF] border-[#067D62]/30 text-[#067D62]'
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      {/* PRODUCTS */}
      {tab === 'products' ? (
        <div className="card mt-3 p-3 md:p-4">
          <div className="flex flex-wrap items-center gap-2 justify-between mb-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
              <div className="flex items-center gap-2 bg-white border border-neutral-300 rounded-full px-3 py-1.5 flex-1 min-w-[180px] max-w-xs">
                <Search className="w-4 h-4 text-neutral-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="ابحث باسم المنتج..."
                  className="flex-1 text-[13px] outline-none bg-transparent"
                />
              </div>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="border border-neutral-300 rounded-full px-3 py-1.5 text-[12.5px] bg-white outline-none"
              >
                <option value="all">كل الأقسام</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={visFilter}
                onChange={(e) => setVisFilter(e.target.value)}
                className="border border-neutral-300 rounded-full px-3 py-1.5 text-[12.5px] bg-white outline-none"
              >
                <option value="all">كل الحالات</option>
                <option value="visible">الظاهر فقط</option>
                <option value="hidden">المخفي فقط</option>
              </select>
            </div>
            <button
              onClick={() =>
                setEditing({
                  ...blankProduct,
                  cat: categories[0]?.id || 'beans',
                  group: categories[0]?.name || '',
                })
              }
              className="btn-orange rounded-full px-4 py-2 text-[12.5px] font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> إضافة منتج جديد
            </button>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2">
            {filteredProducts.map((p) => (
              <div key={p.id} className="border border-neutral-200 rounded-lg p-2.5 flex gap-2.5 items-center">
                <div className="w-14 h-14 rounded overflow-hidden bg-white border border-neutral-100 shrink-0">
                  <ProductImage image={p.image} name={p.name} crop={p.crop} contain={isBagImage(p.image)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-[13px] truncate">{p.name}</div>
                  <div className="text-[11px] text-neutral-500 truncate">
                    {categories.find((c) => c.id === p.cat)?.name || 'قسم آخر'}
                  </div>
                  <div className="text-[12px] font-bold text-[#B12704] mt-0.5">{priceSummary(p)}</div>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditProduct(p)}
                      className="p-2 rounded-md border border-neutral-200 text-neutral-700"
                      aria-label="تعديل"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(p)}
                      className="p-2 rounded-md border border-neutral-200 text-[#CC0C39]"
                      aria-label="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => toggleVisible(p)}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 ${
                      p.visible === false
                        ? 'bg-neutral-100 text-neutral-500'
                        : 'bg-[#E7F6EF] text-[#067D62]'
                    }`}
                  >
                    {p.visible === false ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {p.visible === false ? 'مخفي' : 'ظاهر'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-[12.5px] min-w-[720px]">
              <thead>
                <tr className="text-right text-neutral-500 border-b border-neutral-200">
                  <th className="py-2 font-bold">المنتج</th>
                  <th className="py-2 font-bold">القسم</th>
                  <th className="py-2 font-bold">السعر</th>
                  <th className="py-2 font-bold">الظهور</th>
                  <th className="py-2 font-bold text-left">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="border-b border-neutral-100 hover:bg-[#fafafa]">
                    <td className="py-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded overflow-hidden bg-white border border-neutral-100 shrink-0">
                          <ProductImage image={p.image} name={p.name} crop={p.crop} contain={isBagImage(p.image)} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold truncate max-w-[260px]">{p.name}</div>
                          <div className="text-[11px] text-neutral-500 truncate max-w-[260px]">{p.group}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 text-neutral-600">
                      {categories.find((c) => c.id === p.cat)?.name || 'قسم غير مصنف'}
                    </td>
                    <td className="py-2 font-bold text-[#B12704]">{priceSummary(p)}</td>
                    <td className="py-2">
                      <button
                        onClick={() => toggleVisible(p)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-bold ${
                          p.visible === false
                            ? 'bg-neutral-100 text-neutral-500'
                            : 'bg-[#E7F6EF] text-[#067D62]'
                        }`}
                      >
                        {p.visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {p.visible === false ? 'مخفي' : 'ظاهر'}
                      </button>
                    </td>
                    <td className="py-2">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => openEditProduct(p)}
                          className="p-2 text-neutral-600 hover:text-[#0066c0]"
                          aria-label="تعديل"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(p)}
                          className="p-2 text-neutral-600 hover:text-[#CC0C39]"
                          aria-label="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11.5px] text-neutral-500 mt-2">المعروض: {filteredProducts.length} منتجاً</p>
        </div>
      ) : null}

      {/* CATEGORIES */}
      {tab === 'categories' ? (
        <div className="card mt-3 p-3 md:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display font-extrabold text-[15.5px]">إدارة أقسام المتجر</h2>
              <p className="text-[11.5px] text-neutral-600">
                عدّل اسم القسم أو ترتيبه بالأسهم أو أخفه مؤقتاً دون حذف منتجاته.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {categories.map((c, idx) => {
              const draft = catEdits[c.id] || {}
              const nameVal = draft.name ?? c.name
              const blurbVal = draft.blurb ?? (c.blurb || '')
              const dirty =
                (draft.name !== undefined && draft.name.trim() !== c.name) ||
                (draft.blurb !== undefined && draft.blurb !== (c.blurb || ''))
              return (
                <div
                  key={c.id}
                  className={`border rounded-lg p-2.5 flex flex-wrap items-center gap-2 ${
                    c.visible === false ? 'bg-neutral-50 border-neutral-200 opacity-80' : 'border-neutral-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveCategory(idx, -1)}
                      aria-label="تحريك لأعلى"
                      className="p-1.5 rounded border border-neutral-200 text-neutral-600 disabled:opacity-30 hover:bg-neutral-100"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === categories.length - 1}
                      onClick={() => moveCategory(idx, 1)}
                      aria-label="تحريك لأسفل"
                      className="p-1.5 rounded border border-neutral-200 text-neutral-600 disabled:opacity-30 hover:bg-neutral-100"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <input
                    value={nameVal}
                    onChange={(e) =>
                      setCatEdits((prev) => ({
                        ...prev,
                        [c.id]: { ...prev[c.id], name: e.target.value },
                      }))
                    }
                    className="border border-neutral-300 rounded-md px-2.5 py-1.5 text-[13px] font-bold flex-1 min-w-[140px] outline-none focus:border-[#FF9900]"
                  />
                  <input
                    value={blurbVal}
                    onChange={(e) =>
                      setCatEdits((prev) => ({
                        ...prev,
                        [c.id]: { ...prev[c.id], blurb: e.target.value },
                      }))
                    }
                    placeholder="وصف قصير للقسم"
                    className="border border-neutral-300 rounded-md px-2.5 py-1.5 text-[12px] flex-1 min-w-[160px] outline-none focus:border-[#FF9900]"
                  />

                  <button
                    type="button"
                    onClick={() => toggleCategoryVisible(c)}
                    className={`px-2.5 py-1.5 rounded-full text-[11.5px] font-bold flex items-center gap-1 ${
                      c.visible === false
                        ? 'bg-neutral-200 text-neutral-600'
                        : 'bg-[#E7F6EF] text-[#067D62]'
                    }`}
                  >
                    {c.visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {c.visible === false ? 'مخفي' : 'ظاهر'}
                  </button>

                  {dirty ? (
                    <button
                      type="button"
                      disabled={savingCatId === c.id}
                      onClick={async () => {
                        if (!nameVal.trim()) return
                        await saveCategory(c, { name: nameVal.trim(), blurb: blurbVal })
                        setCatEdits((prev) => {
                          const copy = { ...prev }
                          delete copy[c.id]
                          return copy
                        })
                      }}
                      className="btn-orange rounded-full px-3 py-1.5 text-[12px] font-bold"
                    >
                      {savingCatId === c.id ? 'حفظ…' : 'حفظ'}
                    </button>
                  ) : null}

                  <StoreLink to={`/c/${c.id}`} className="link-blue text-[12px] font-bold flex items-center gap-0.5">
                    عرض <ChevronLeft className="w-3.5 h-3.5" />
                  </StoreLink>
                </div>
              )
            })}
          </div>

          <div className="mt-4 border-t border-neutral-200 pt-3">
            <h3 className="font-display font-extrabold text-[14px] mb-2">إضافة قسم جديد</h3>
            <div className="flex flex-wrap gap-2">
              <input
                value={newCat.name}
                onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                placeholder="اسم القسم"
                className="border border-neutral-300 rounded-md px-3 py-2 text-[13px] flex-1 min-w-[140px] outline-none focus:border-[#FF9900]"
              />
              <input
                value={newCat.blurb}
                onChange={(e) => setNewCat({ ...newCat, blurb: e.target.value })}
                placeholder="وصف قصير للقسم"
                className="border border-neutral-300 rounded-md px-3 py-2 text-[13px] flex-1 min-w-[160px] outline-none focus:border-[#FF9900]"
              />
              <button onClick={addCategory} className="btn-yellow rounded-full px-5 py-2 text-[12.5px] font-bold">
                إضافة القسم
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ORDERS */}
      {tab === 'orders' ? (
        <div className="mt-3 space-y-3">
          <div className="card p-3 flex flex-wrap gap-2 items-center justify-between">
            <div className="flex items-center gap-2 bg-white border border-neutral-300 rounded-full px-3 py-1.5 flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-neutral-400" />
              <input
                value={orderQ}
                onChange={(e) => setOrderQ(e.target.value)}
                placeholder="ابحث برقم الطلب أو اسم العميل أو الهاتف..."
                className="flex-1 text-[13px] outline-none bg-transparent"
              />
            </div>
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="border border-neutral-300 rounded-full px-3 py-1.5 text-[12.5px] bg-white outline-none"
            >
              <option value="all">كل حالات الطلبات</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="card p-8 text-center text-[13px] text-neutral-600">
              لا توجد طلبات مطابقة حالياً.
            </div>
          ) : (
            filteredOrders.map((o) => (
              <div key={o.id} className="card p-3 md:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-2">
                  <div className="text-[12.5px]">
                    <b dir="ltr">{o.orderNo || o.id?.slice(0, 8)}</b>
                    <span className="text-neutral-500"> · {new Date(o.placedAt || o.createdAt).toLocaleString('ar-EG-u-nu-latn')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-extrabold text-[#B12704]">{EGP(o.total)}</span>
                    <select
                      value={deH(o.status) || 'جديد'}
                      onChange={(e) => setStatus(o, e.target.value)}
                      className="text-[12px] border border-neutral-300 rounded-md px-2 py-1.5 bg-white"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 mt-2 text-[12.5px]">
                  <div className="space-y-0.5">
                    <div><span className="text-neutral-500">العميل: </span>{o.customerName}</div>
                    <div><span className="text-neutral-500">الهاتف: </span><span dir="ltr">{o.phone}</span></div>
                    <div><span className="text-neutral-500">العنوان: </span>{o.gov} — {o.city} — {o.address}</div>
                    {o.notes ? <div><span className="text-neutral-500">ملاحظات: </span>{o.notes}</div> : null}
                  </div>
                  <div className="space-y-1">
                    {(o.items || []).map((it, i) => (
                      <div key={i} className="flex justify-between gap-2 border-b border-dashed border-neutral-200 pb-1">
                        <span className="truncate">
                          {it.name}{it.variant ? ` — ${fixSugar(it.variant)}` : ''} × {it.qty}
                        </span>
                        <span className="shrink-0">{EGP(it.total ?? (it.unitPrice || 0) * (it.qty || 1))}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {o.phone ? (
                  <button
                    onClick={() =>
                      share.whatsapp(
                        String(o.phone).replace(/\D/g, '').replace(/^0/, '20'),
                        `مرحباً ${o.customerName || ''}، بخصوص طلبك ${o.orderNo || ''} من ${STORE.name}`,
                      )
                    }
                    className="mt-3 btn-yellow rounded-full px-3.5 py-2 text-[12px] font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> مراسلة العميل
                  </button>
                ) : null}
              </div>
            ))
          )}
        </div>
      ) : null}

      {/* PAYMENTS — انستا باي */}
      {tab === 'payments' ? (
        <div className="mt-3 space-y-3">
          <div className="card p-3 md:p-4">
            <h2 className="font-display font-extrabold text-[15.5px] mb-1">بيانات حساب انستا باي</h2>
            <p className="text-[11.5px] text-neutral-600 leading-5 mb-3">
              هذه البيانات تظهر للعميل عند اختيار الدفع بانستا باي أو تحويل العربون. اكتب عنوان الدفع
              (مثل name@instapay) أو رقم الموبايل المرتبط بالحساب — واحد منهما على الأقل.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[12px] font-bold block mb-1">عنوان الدفع (InstaPay address)</label>
                <input
                  dir="ltr"
                  value={instapay.address}
                  onChange={(e) => setInstapay({ ...instapay, address: e.target.value })}
                  placeholder="name@instapay"
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
              <div>
                <label className="text-[12px] font-bold block mb-1">رقم الموبايل المرتبط بالحساب</label>
                <input
                  dir="ltr"
                  inputMode="tel"
                  value={instapay.phone}
                  onChange={(e) => setInstapay({ ...instapay, phone: e.target.value })}
                  placeholder="01xxxxxxxxx"
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
              <div>
                <label className="text-[12px] font-bold block mb-1">اسم صاحب الحساب</label>
                <input
                  value={instapay.holder}
                  onChange={(e) => setInstapay({ ...instapay, holder: e.target.value })}
                  placeholder="الاسم كما يظهر في انستا باي"
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
              <div>
                <label className="text-[12px] font-bold block mb-1">رابط الدفع (اختياري)</label>
                <input
                  dir="ltr"
                  value={instapay.link}
                  onChange={(e) => setInstapay({ ...instapay, link: e.target.value })}
                  placeholder="https://ipn.eg/..."
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button onClick={saveInstapay} className="btn-orange rounded-full px-4 py-2 text-[12.5px] font-bold">
                حفظ بيانات انستا باي
              </button>
              <span
                className={`text-[11.5px] font-bold rounded-full px-3 py-1 border ${
                  instapayReady(savedInstapay)
                    ? 'bg-[#E7F6EF] text-[#067D62] border-[#067D62]/30'
                    : 'bg-[#FFF3E0] text-[#C45500] border-[#FF9900]/40'
                }`}
              >
                {instapayReady(savedInstapay) ? 'مفعّل — يظهر للعملاء' : 'لم تُضف بيانات الحساب بعد'}
              </span>
            </div>
          </div>

          <div className="card p-3 md:p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-extrabold text-[15.5px]">تحويلات انستا باي</h2>
              <p className="text-[11.5px] text-neutral-600 mt-0.5 leading-5">
                راجع وصول المبلغ فعلياً في تطبيق انستا باي قبل التأكيد.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-[12px] font-bold">
              <span className="bg-[#FFF3E0] text-[#C45500] border border-[#FF9900]/40 rounded-full px-3 py-1">
                بانتظار المراجعة {pendingPayments.length}
              </span>
              <span className="bg-[#E7F6EF] text-[#067D62] border border-[#067D62]/30 rounded-full px-3 py-1">
                تم التحقق {payments.length - pendingPayments.length}
              </span>
            </div>
          </div>

          {payments.length === 0 ? (
            <div className="card p-8 text-center text-[13px] text-neutral-600">
              لا توجد تحويلات بعد — ستظهر هنا فور اختيار أي عميل للدفع بانستا باي.
            </div>
          ) : (
            payments.map((o) => {
              const st = o.paymentStatus || 'بانتظار التحقق'
              const tone =
                st === 'تم التحقق'
                  ? 'bg-[#E7F6EF] text-[#067D62] border-[#067D62]/30'
                  : st === 'مرفوض'
                    ? 'bg-[#FDECEF] text-[#CC0C39] border-[#CC0C39]/30'
                    : 'bg-[#FFF3E0] text-[#C45500] border-[#FF9900]/40'
              return (
                <div key={o.id} className="card p-3 md:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-2">
                    <div className="text-[12.5px]">
                      <b dir="ltr">{o.orderNo || o.id?.slice(0, 8)}</b>
                      <span className="text-neutral-500"> · {new Date(o.placedAt || o.createdAt).toLocaleString('ar-EG-u-nu-latn')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-extrabold text-[#B12704]">{EGP(o.total)}</span>
                      <span className={`px-2.5 py-1 rounded-full border text-[11.5px] font-bold ${tone}`}>{st}</span>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 mt-2 text-[12.5px]">
                    <div className="space-y-0.5">
                      <div><span className="text-neutral-500">العميل: </span>{o.customerName}</div>
                      <div><span className="text-neutral-500">الهاتف: </span><span dir="ltr">{o.phone}</span></div>
                      <div><span className="text-neutral-500">الوسيلة: </span>{payMethodLabel(o.paymentMethod)}</div>
                      <div><span className="text-neutral-500">رقم عملية التحويل: </span><b dir="ltr">{o.transferRef || '—'}</b></div>
                    </div>
                    <div className="space-y-1">
                      {(o.items || []).slice(0, 6).map((it, i) => (
                        <div key={i} className="flex justify-between gap-2 border-b border-dashed border-neutral-200 pb-1">
                          <span className="truncate">{it.name}{it.variant ? ` — ${fixSugar(it.variant)}` : ''} × {it.qty}</span>
                          <span className="shrink-0">{EGP(it.total ?? (it.unitPrice || 0) * (it.qty || 1))}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {st !== 'تم التحقق' ? (
                      <button onClick={() => markPaid(o)} className="btn-orange rounded-full px-3.5 py-2 text-[12px] font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> تأكيد وصول المبلغ
                      </button>
                    ) : null}
                    {st !== 'مرفوض' ? (
                      <button onClick={() => rejectPay(o)} className="border border-[#CC0C39]/40 text-[#CC0C39] rounded-full px-3.5 py-2 text-[12px] font-bold flex items-center gap-1.5">
                        <XCircle className="w-4 h-4" /> رفض التحويل
                      </button>
                    ) : null}
                  </div>
                </div>
              )
            })
          )}
        </div>
      ) : null}

      {/* DEPOSIT — العربون */}
      {tab === 'deposit' ? (
        <div className="mt-3 space-y-3">
          <div className="card p-3 md:p-4">
            <h2 className="font-display font-extrabold text-[15.5px] mb-1">العربون المقدم</h2>
            <p className="text-[11.5px] text-neutral-600 leading-5 mb-3">
              أنت من يحدد قيمة العربون للطلبات التي تصل للحد الأدنى.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="text-[12px] font-bold block mb-1">الحد الأدنى للطلب (ج.م)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  value={deposit.threshold}
                  onChange={(e) => setDeposit({ ...deposit, threshold: e.target.value })}
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
              <div>
                <label className="text-[12px] font-bold block mb-1">طريقة حساب العربون</label>
                <select
                  value={deposit.type}
                  onChange={(e) => setDeposit({ ...deposit, type: e.target.value })}
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] bg-white outline-none focus:border-[#FF9900]"
                >
                  <option value="percent">نسبة من إجمالي الطلب %</option>
                  <option value="fixed">مبلغ ثابت بالجنيه</option>
                </select>
              </div>
              <div>
                <label className="text-[12px] font-bold block mb-1">
                  قيمة العربون {deposit.type === 'percent' ? '(%)' : '(ج.م)'}
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  value={deposit.value}
                  onChange={(e) => setDeposit({ ...deposit, value: e.target.value })}
                  placeholder="0 = العربون معطّل"
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button onClick={saveDeposit} className="btn-orange rounded-full px-4 py-2 text-[12.5px] font-bold">
                حفظ إعدادات العربون
              </button>
              <span
                className={`text-[11.5px] font-bold rounded-full px-3 py-1 border ${
                  Number(deposit.value) > 0
                    ? 'bg-[#E7F6EF] text-[#067D62] border-[#067D62]/30'
                    : 'bg-[#FFF3E0] text-[#C45500] border-[#FF9900]/40'
                }`}
              >
                {Number(deposit.value) > 0
                  ? `مفعّل — عربون طلب بـ 200 ج.م = ${EGP(
                      depositFor(200, {
                        depositThreshold: deposit.threshold,
                        depositType: deposit.type,
                        depositValue: deposit.value,
                      }),
                    )}`
                  : 'العربون غير مفعّل حالياً'}
              </span>
            </div>
          </div>

          {depositOrders.map((o) => {
            const st = o.depositStatus || 'بانتظار التحقق'
            return (
              <div key={o.id} className="card p-3 md:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-2">
                  <b dir="ltr">{o.orderNo || o.id?.slice(0, 8)}</b>
                  <span className="text-[12.5px]">
                    عربون: <b className="text-[#B12704]">{EGP(o.depositDue)}</b> — {st}
                  </span>
                </div>
                <div className="text-[12.5px] mt-2">
                  <div>{o.customerName} — <span dir="ltr">{o.phone}</span></div>
                  <div>مرجع التحويل: <b dir="ltr">{o.depositRef || o.transferRef || '—'}</b></div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {st !== 'تم التحقق' ? (
                    <button onClick={() => verifyDeposit(o)} className="btn-orange rounded-full px-3.5 py-2 text-[12px] font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> تأكيد استلام العربون
                    </button>
                  ) : null}
                  {st !== 'مرفوض' ? (
                    <button onClick={() => rejectDeposit(o)} className="border border-[#CC0C39]/40 text-[#CC0C39] rounded-full px-3.5 py-2 text-[12px] font-bold flex items-center gap-1.5">
                      <XCircle className="w-4 h-4" /> رفض العربون
                    </button>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}

      {/* BANNER */}
      {tab === 'banner' && banner ? (
        <div className="card mt-3 p-3 md:p-4">
          <h2 className="font-display font-extrabold text-[15.5px] mb-3">البانر الرئيسي للصفحة الأولى</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <div>
                <label className="text-[12px] font-bold block mb-1">العنوان</label>
                <input
                  value={banner.title || ''}
                  onChange={(e) => setBanner({ ...banner, title: e.target.value })}
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
              <div>
                <label className="text-[12px] font-bold block mb-1">النص التعريفي</label>
                <textarea
                  value={banner.subtitle || ''}
                  onChange={(e) => setBanner({ ...banner, subtitle: e.target.value })}
                  rows={3}
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
              <div>
                <label className="text-[12px] font-bold block mb-1">صورة البانر</label>
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    ref={bannerFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleBannerImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingBanner}
                    onClick={() => bannerFileRef.current?.click()}
                    className="btn-yellow rounded-full px-3.5 py-2 text-[12px] font-bold flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingBanner ? 'جارٍ الرفع…' : 'رفع صورة من الجهاز'}
                  </button>
                </div>
                <input
                  value={banner.image || ''}
                  onChange={(e) => setBanner({ ...banner, image: e.target.value })}
                  dir="ltr"
                  placeholder="https://... أو /store-images/hero-banner.webp"
                  className="mt-2 w-full border border-neutral-300 rounded-md px-3 py-2 text-[12px] outline-none focus:border-[#FF9900]"
                />
              </div>
              <div>
                <label className="text-[12px] font-bold block mb-1">نص زر التسوّق</label>
                <input
                  value={banner.cta || ''}
                  onChange={(e) => setBanner({ ...banner, cta: e.target.value })}
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
              <button onClick={saveBanner} className="btn-orange rounded-full px-5 py-2 text-[13px] font-bold">
                حفظ البانر
              </button>
            </div>
            <div>
              <div className="text-[12px] font-bold mb-1">معاينة</div>
              <div className="aspect-video rounded-lg overflow-hidden bg-[#131921]">
                <ProductImage image={banner.image} name="بانر" />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* PRODUCT ADD / EDIT MODAL */}
      {editing ? (
        <div
          className="fixed inset-0 z-[70] flex items-end md:items-center justify-center bg-black/50 md:p-6"
          style={{ height: 'var(--visual-height, 100dvh)' }}
        >
          <div
            className="w-full md:max-w-2xl bg-white rounded-t-2xl md:rounded-2xl p-4 md:p-5 overflow-y-auto"
            style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 1.5rem)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-extrabold text-[17px]">
                {editing.id ? 'تعديل المنتج' : 'إضافة منتج جديد'}
              </h3>
              <button onClick={() => setEditing(null)} aria-label="إغلاق" className="p-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[12px] font-bold block mb-1">اسم المنتج *</label>
                <input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="مثال: توليفة تهامة الخاصة"
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>

              <div>
                <label className="text-[12px] font-bold block mb-1">القسم *</label>
                <select
                  value={editing.cat}
                  onChange={(e) => setEditing({ ...editing, cat: e.target.value })}
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] bg-white outline-none focus:border-[#FF9900]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[12px] font-bold block mb-1">المجموعة / التصنيف الفرعي</label>
                <input
                  value={editing.group || ''}
                  onChange={(e) => setEditing({ ...editing, group: e.target.value })}
                  placeholder="مثال: التوليفات"
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>

              {/* Pricing mode selector */}
              <div className="sm:col-span-2">
                <label className="text-[12px] font-bold block mb-1">نظام التسعير</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {PRICING_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setEditing({ ...editing, pricingMode: m.id })}
                      className={`py-2 px-2 rounded-md border text-[12px] font-bold ${
                        editing.pricingMode === m.id
                          ? 'border-[#FF9900] bg-[#FFF9EF] text-[#0F1111]'
                          : 'border-neutral-300 text-neutral-600'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {editing.pricingMode === 'kg' ? (
                <>
                  <div>
                    <label className="text-[12px] font-bold block mb-1">سعر الكيلو (سادة) *</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={editing.perKg ?? ''}
                      onChange={(e) => setEditing({ ...editing, perKg: e.target.value })}
                      className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-bold block mb-1">سعر الكيلو (محوج — اختياري)</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={editing.spicedPerKg ?? ''}
                      onChange={(e) => setEditing({ ...editing, spicedPerKg: e.target.value })}
                      placeholder="اتركه فارغاً إن لم يتوفر"
                      className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                    />
                  </div>
                </>
              ) : editing.pricingMode === 'cup' ? (
                <>
                  <div>
                    <label className="text-[12px] font-bold block mb-1">سعر الحجم D *</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={editing.priceD ?? ''}
                      onChange={(e) => setEditing({ ...editing, priceD: e.target.value })}
                      className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-bold block mb-1">سعر الحجم S (اختياري)</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      value={editing.priceS ?? ''}
                      onChange={(e) => setEditing({ ...editing, priceS: e.target.value })}
                      placeholder="فارغ = حجم واحد فقط"
                      className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                    />
                  </div>
                </>
              ) : (
                <div className="sm:col-span-2">
                  <label className="text-[12px] font-bold block mb-1">سعر المنتج (ج.م) *</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={editing.price ?? ''}
                    onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                    className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                  />
                </div>
              )}

              {/* Image upload from computer */}
              <div className="sm:col-span-2 border border-neutral-200 rounded-lg p-3 bg-[#fafafa]">
                <label className="text-[12px] font-bold block mb-2">صورة المنتج</label>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-20 h-20 rounded-md overflow-hidden border border-neutral-200 bg-white shrink-0">
                    <ProductImage
                      image={editing.image}
                      name={editing.name || 'معاينة'}
                      crop={!editing.image ? editing.crop : null}
                      contain={isBagImage(editing.image)}
                    />
                  </div>
                  <div className="flex-1 min-w-[200px] space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={productFileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleProductImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingImg}
                        onClick={() => productFileRef.current?.click()}
                        className="btn-yellow rounded-full px-3.5 py-2 text-[12px] font-bold flex items-center gap-1.5 disabled:opacity-60"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingImg ? 'جارٍ رفع الصورة…' : 'رفع صورة من الكمبيوتر / الموبايل'}
                      </button>
                      {editing.image ? (
                        <button
                          type="button"
                          onClick={() => setEditing({ ...editing, image: '' })}
                          className="border border-neutral-300 bg-white rounded-full px-3 py-2 text-[12px] font-bold text-neutral-700"
                        >
                          إزالة الصورة المخصصة
                        </button>
                      ) : null}
                    </div>
                    <input
                      value={editing.image || ''}
                      onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                      dir="ltr"
                      placeholder="أو الصق رابط صورة مباشر https://..."
                      className="w-full border border-neutral-300 bg-white rounded-md px-2.5 py-1.5 text-[12px] outline-none focus:border-[#FF9900]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[12px] font-bold block mb-1">الشارة</label>
                <select
                  value={editing.badge || ''}
                  onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] bg-white outline-none"
                >
                  {BADGES.map((b) => (
                    <option key={b.id} value={b.id}>{b.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <label className="flex items-center gap-2 text-[12.5px] font-bold cursor-pointer py-2">
                  <input
                    type="checkbox"
                    checked={editing.visible !== false}
                    onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                    className="w-4 h-4 accent-[#FF9900]"
                  />
                  ظاهر للعملاء في المتجر
                </label>
              </div>

              <div className="sm:col-span-2">
                <label className="text-[12px] font-bold block mb-1">وصف المنتج (اختياري)</label>
                <textarea
                  value={editing.desc || ''}
                  onChange={(e) => setEditing({ ...editing, desc: e.target.value })}
                  rows={3}
                  placeholder="وصف يظهر للعميل في صفحة المنتج..."
                  className="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={saveProduct}
                disabled={saving || uploadingImg}
                className="btn-orange flex-1 rounded-full py-2.5 text-[13.5px] font-bold disabled:opacity-60"
              >
                {saving ? 'جارٍ الحفظ…' : 'حفظ المنتج'}
              </button>
              <button
                onClick={() => setEditing(null)}
                className="border border-neutral-300 rounded-full px-4 py-2.5 text-[13px] font-bold"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* DELETE CONFIRMATION MODAL */}
      {confirmDelete ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-2xl">
            <h3 className="font-display font-extrabold text-[16px] mb-1.5 text-[#CC0C39]">تأكيد حذف المنتج</h3>
            <p className="text-[13px] text-neutral-700 leading-6 mb-4">
              هل أنت متأكد من حذف <b>«{confirmDelete.name}»</b> نهائياً؟ يمكنك بدلاً من الحذف إخفاؤه
              مؤقتاً إذا كان غير متوفر حالياً.
            </p>
            <div className="flex gap-2">
              <button
                onClick={executeDeleteProduct}
                className="flex-1 bg-[#CC0C39] text-white rounded-full py-2 text-[13px] font-bold"
              >
                نعم، احذف نهائياً
              </button>
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 border border-neutral-300 rounded-full py-2 text-[13px] font-bold"
              >
                تراجع
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
