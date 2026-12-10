import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
  X,
  Check,
} from 'lucide-react'
import { auth } from '../lib/auth'
import { db } from '../lib/db'
import { useLive, useLiveShared } from '../lib/useLive'
import { GOVERNORATES } from '../geo'
import { useGov } from '../components/SiteHeader'
import { STORE } from '../seed'

export default function Account() {
  const [user, setUser] = useState(() => auth.getCurrentUser())
  const [owner, setOwner] = useState(() => auth.isAppOwner())
  const [open, setOpen] = useState(false)
  const [gov] = useGov()
  const { data: addresses } = useLive('addresses', { order: '-createdAt' })
  const { data: favorites } = useLive('favorites')
  const { data: orders } = useLiveShared('orders')

  const [form, setForm] = useState({ name: '', phone: '', gov, city: '', address: '', isDefault: false })

  useEffect(() =>
    auth.onAuthChange((u) => {
      setUser(u)
      setOwner(!!auth.isAppOwner())
    }), [])

  const save = async () => {
    if (!form.name.trim() || !/^01\d{9}$/.test(form.phone.trim()) || form.address.trim().length < 5) return
    const list = addresses || []
    if (form.isDefault || list.length === 0) {
      for (const a of list) {
        if (a.isDefault) await db.update('addresses', a.id, { isDefault: false })
      }
    }
    await db.insert('addresses', {
      ...form,
      isDefault: form.isDefault || list.length === 0,
    })
    setForm({ name: '', phone: '', gov, city: '', address: '', isDefault: false })
    setOpen(false)
  }

  const makeDefault = async (id) => {
    for (const a of addresses || []) {
      await db.update('addresses', a.id, { isDefault: a.id === id })
    }
  }

  if (!user) {
    return (
      <div className="max-w-[1200px] mx-auto w-full px-2 md:px-4 pt-6">
        <div className="card max-w-lg mx-auto p-6 md:p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-[#FFF3E0] grid place-items-center mx-auto mb-3">
            <User className="w-7 h-7 text-[#C45500]" />
          </div>
          <h1 className="font-display font-extrabold text-[20px] mb-1">حسابك في بن تهامة</h1>
          <p className="text-[12.5px] text-neutral-600 leading-6 mb-4">
            سجّل الدخول لحفظ طلباتك وعناوينك ومفضلتك على كل اجهزتك.
          </p>
          <button
            onClick={() => auth.signIn()}
            className="btn-orange w-full rounded-full py-3 text-[14px] font-bold flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" /> تسجيل الدخول / انشاء حساب
          </button>
          <p className="text-[11px] text-neutral-500 mt-3">
            يمكنك التسوق وارسال الطلب بدون حساب ايضاً — سيبقى الطلب محفوظاً على هذا الجهاز.
          </p>
        </div>
      </div>
    )
  }

  const stats = [
    { to: '/orders', icon: Package, label: 'الطلبات', value: (orders || []).length },
    { to: '/favorites', icon: Heart, label: 'المفضلة', value: (favorites || []).length },
    { to: '/cart', icon: Package, label: 'سلة التسوق', value: '—' },
  ]

  return (
    <div className="max-w-[1200px] mx-auto w-full px-2 md:px-4 pt-3">
      <div className="card p-4 md:p-5 flex items-center gap-3">
        <div className="w-14 h-14 rounded-full bg-[#232F3E] grid place-items-center text-[#FF9900] font-display font-extrabold text-[20px] shrink-0">
          {(user.displayName || user.email || 'ع').trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="font-display font-extrabold text-[18px] md:text-[22px] truncate">
            {user.displayName || 'عميل بن تهامة'}
          </h1>
          <p className="text-[12px] text-neutral-600 truncate" dir="ltr">{user.email}</p>
        </div>
        <button
          onClick={() => auth.signOut()}
          className="border border-neutral-300 rounded-full px-3 py-2 text-[12px] font-bold flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" /> خروج
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 md:gap-3 mt-3">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Link key={s.label} to={s.to} className="card p-3 md:p-4 flex flex-col items-center gap-1 hover:shadow-md transition-shadow">
              <Icon className="w-5 h-5 text-[#C45500]" />
              <span className="text-[15px] font-extrabold">{s.value}</span>
              <span className="text-[11.5px] text-neutral-600">{s.label}</span>
            </Link>
          )
        })}
      </div>

      {owner ? (
        <Link
          to="/admin"
          className="card mt-3 p-4 flex items-center justify-between hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-[#0066c0]" />
            <div>
              <div className="text-[13.5px] font-bold">لوحة تحكم المتجر</div>
              <div className="text-[11.5px] text-neutral-600">ادارة المنتجات والاقسام والطلبات</div>
            </div>
          </div>
          <span className="link-blue text-[12.5px] font-bold">فتح</span>
        </Link>
      ) : null}

      <div className="card mt-3 p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-extrabold text-[15.5px]">العناوين المحفوظة</h2>
          <button
            onClick={() => setOpen(true)}
            className="btn-yellow rounded-full px-3 py-1.5 text-[12px] font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> عنوان جديد
          </button>
        </div>

        {(addresses || []).length === 0 ? (
          <p className="text-[12.5px] text-neutral-600">
            لا توجد عناوين محفوظة — اضف عنوانك لتُعبا بيانات التوصيل تلقايياً في الطلبات القادمة.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-2">
            {(addresses || []).map((a) => (
              <div key={a.id} className="border border-neutral-200 rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold flex items-center gap-1.5">
                      {a.name}
                      {a.isDefault ? (
                        <span className="text-[10px] bg-[#E7F6EF] text-[#067D62] px-1.5 py-0.5 rounded-full font-bold">
                          افتراضي
                        </span>
                      ) : null}
                    </div>
                    <div className="text-[11.5px] text-neutral-600 mt-0.5" dir="ltr">{a.phone}</div>
                    <div className="text-[11.5px] text-neutral-600 leading-5 mt-0.5">
                      <MapPin className="w-3 h-3 inline mb-0.5" /> {a.gov} — {a.city} — {a.address}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    {!a.isDefault ? (
                      <button onClick={() => makeDefault(a.id)} className="text-[11px] link-blue font-bold" aria-label="تعيين افتراضي">
                        <Check className="w-4 h-4" />
                      </button>
                    ) : null}
                    <button
                      onClick={async () => {
                        if (window.confirm('حذف هذا العنوان؟')) await db.delete('addresses', a.id)
                      }}
                      className="text-neutral-500 hover:text-[#CC0C39]"
                      aria-label="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card mt-3 p-4 text-[12px] text-neutral-600 leading-6">
        <div className="font-bold text-[#0F1111] text-[13px] mb-1">{STORE.name} — {STORE.latin}</div>
        {STORE.branch}
        <br />
        خدمة العملاء: <a href={`tel:${STORE.phone}`} dir="ltr" className="link-blue">{STORE.phone}</a>
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-[70] flex items-end md:items-center justify-center bg-black/50 md:p-6"
          style={{ height: 'var(--visual-height, 100dvh)' }}
        >
          <div
            className="w-full md:max-w-lg bg-white rounded-t-2xl md:rounded-2xl p-4 overflow-y-auto"
            style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 2rem)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-extrabold text-[16px]">اضافة عنوان</h3>
              <button onClick={() => setOpen(false)} aria-label="اغلاق" className="p-2">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="اسم المستلم"
                className="col-span-2 border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
              />
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="01xxxxxxxxx"
                dir="ltr"
                inputMode="tel"
                className="col-span-2 border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
              />
              <select
                value={form.gov}
                onChange={(e) => setForm({ ...form, gov: e.target.value })}
                className="border border-neutral-300 rounded-md px-3 py-2 text-[13px] bg-white outline-none"
              >
                {GOVERNORATES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="المدينة / المركز"
                className="border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
              />
              <textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                rows={2}
                placeholder="العنوان بالتفصيل"
                className="col-span-2 border border-neutral-300 rounded-md px-3 py-2 text-[13px] outline-none focus:border-[#FF9900]"
              />
              <label className="col-span-2 flex items-center gap-2 text-[12.5px]">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="w-4 h-4 accent-[#FF9900]"
                />
                اجعله العنوان الافتراضي
              </label>
            </div>
            <button onClick={save} className="btn-orange w-full mt-3 rounded-full py-2.5 text-[13.5px] font-bold">
              حفظ العنوان
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
