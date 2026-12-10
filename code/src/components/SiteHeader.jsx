import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import {
  Coffee,
  Heart,
  MapPin,
  Menu,
  Package,
  Search,
  ShoppingCart,
  User,
  X,
  ChevronLeft,
  LayoutDashboard,
} from 'lucide-react'
import { useCatalog, searchProducts } from '../hooks/useCatalog'
import { useCart } from '../hooks/useCart'
import { auth } from '../lib/auth'
import { STORE, EGP } from '../seed'
import { GOVERNORATES } from '../geo'

export const GOV_KEY = 'tohama-gov'

export function useGov() {
  const [gov, setGov] = useState(() => {
    try {
      return localStorage.getItem(GOV_KEY) || STORE.branch.split(' – ')[0]
    } catch {
      return 'كفر الشيخ'
    }
  })
  const save = (g) => {
    setGov(g)
    try {
      localStorage.setItem(GOV_KEY, g)
    } catch {
      /* ignore */
    }
  }
  return [gov, save]
}

function SearchBox({ className = '', autoFocusKey }) {
  const { products } = useCatalog()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)

  useEffect(() => {
    const onDoc = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [autoFocusKey])

  const suggestions = useMemo(() => searchProducts(products, q).slice(0, 7), [products, q])

  const submit = (e) => {
    e?.preventDefault()
    setOpen(false)
    navigate(`/search?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <form onSubmit={submit} ref={boxRef} className={`relative ${className}`}>
      <div className="flex items-stretch rounded-md overflow-hidden bg-white ring-[#FF9900] focus-within:ring-2">
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          placeholder="ابحث عن بن، توليفة، مشروبات..."
          className="flex-1 min-w-0 px-3 py-2 text-[14px] text-[#0F1111] outline-none placeholder:text-neutral-500"
          aria-label="بحث"
        />
        <button
          type="submit"
          aria-label="بحث"
          className="bg-[#febd69] hover:bg-[#f3a847] px-4 flex items-center justify-center text-[#131921]"
        >
          <Search className="w-5 h-5" />
        </button>
      </div>

      {open && q.trim().length > 0 ? (
        <div className="absolute inset-x-0 top-full mt-1 bg-white rounded-md shadow-2xl border border-neutral-200 overflow-hidden text-[#0F1111] max-h-[60vh] overflow-y-auto">
          {suggestions.length === 0 ? (
            <div className="px-3 py-3 text-[13px] text-neutral-500">لا توجد منتجات مطابقة</div>
          ) : (
            suggestions.map((p) => (
              <button
                key={p.id}
                type="button"
                onMouseDown={() => {
                  setOpen(false)
                  navigate(`/p/${p.id}`)
                }}
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#f3f4f5] text-right"
              >
                <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <span className="text-[13px] truncate flex-1">
                  {p.name}
                  <span className="text-neutral-500"> في {p.group}</span>
                </span>
                <span className="text-[11px] text-[#B12704] shrink-0">
                  {EGP(p.perKg || p.priceD || p.price)}
                </span>
              </button>
            ))
          )}
          <button
            type="button"
            onMouseDown={submit}
            className="w-full px-3 py-2 text-[12px] text-[#0066c0] bg-[#f8f8f8] border-t border-neutral-200 text-right"
          >
            عرض كل النتايج عن «{q.trim()}»
          </button>
        </div>
      ) : null}
    </form>
  )
}

function IconBtn({ to, onClick, label, count, children }) {
  const inner = (
    <span className="relative flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-sm hover:outline hover:outline-1 hover:outline-white/70 text-white min-w-[44px] min-h-[44px]">
      {children}
      <span className="text-[10px] leading-none hidden sm:block">{label}</span>
      {count > 0 ? (
        <span className="absolute top-0 left-1 bg-[#FF9900] text-[#131921] text-[10px] font-extrabold rounded-full min-w-[16px] h-4 px-1 grid place-items-center">
          {count > 99 ? '99+' : count}
        </span>
      ) : null}
    </span>
  )
  if (to) return <Link to={to}>{inner}</Link>
  return <button type="button" onClick={onClick}>{inner}</button>
}

export default function SiteHeader() {
  const { categories } = useCatalog()
  const cart = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState(() => auth.getCurrentUser())
  const [drawer, setDrawer] = useState(false)
  const [gov, setGov] = useGov()
  const [govModal, setGovModal] = useState(false)
  const [owner, setOwner] = useState(false)

  useEffect(() => auth.onAuthChange((u) => {
    setUser(u)
    setOwner(!!auth.isAppOwner())
  }), [])

  useEffect(() => {
    setDrawer(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = drawer || govModal ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawer, govModal])

  const signIn = async () => {
    await auth.signIn()
  }

  const shell = document.getElementById('app-shell')

  return (
    <>
      <header className="shrink-0 relative z-40">
        <div className="bg-[#131921] text-white">
          <div className="max-w-[1600px] mx-auto px-2 md:px-4">
            <div className="flex items-center gap-1 md:gap-3 py-1.5">
              <button
                onClick={() => setDrawer(true)}
                aria-label="القايمة"
                className="md:hidden min-w-[40px] min-h-[44px] grid place-items-center text-white"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link to="/" className="shrink-0 flex items-center gap-2 px-1 py-1 rounded-sm hover:outline hover:outline-1 hover:outline-white/70">
                <span className="w-9 h-9 rounded-md bg-gradient-to-br from-[#FFB64D] to-[#FF9900] grid place-items-center shadow-inner">
                  <Coffee className="w-5 h-5 text-[#131921]" />
                </span>
                <span className="leading-none hidden min-[390px]:block">
                  <span className="block font-display font-extrabold text-[15px] tracking-tight">بن تهامة</span>
                  <span className="block text-[8.5px] tracking-[0.22em] text-[#FF9900] font-bold mt-1">
                    TOHAMA COFFEE
                  </span>
                </span>
              </Link>

              <button
                onClick={() => setGovModal(true)}
                className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded-sm hover:outline hover:outline-1 hover:outline-white/70 text-right"
              >
                <MapPin className="w-4 h-4 text-[#FF9900] shrink-0" />
                <span className="leading-tight">
                  <span className="block text-[10px] text-neutral-300">التوصيل الى</span>
                  <span className="block text-[12.5px] font-bold">{gov}</span>
                </span>
              </button>

              <SearchBox className="hidden md:block flex-1" autoFocusKey={location.pathname} />

              <div className="flex items-center gap-0.5 ms-auto">
                <IconBtn
                  onClick={() => (user ? navigate('/account') : signIn())}
                  label={user ? 'حسابي' : 'دخول'}
                >
                  <User className="w-5 h-5" />
                </IconBtn>
                <IconBtn to="/orders" label="طلباتي">
                  <Package className="w-5 h-5" />
                </IconBtn>
                <IconBtn to="/favorites" label="المفضلة">
                  <Heart className="w-5 h-5" />
                </IconBtn>
                <IconBtn to="/cart" label="السلة" count={cart.count}>
                  <ShoppingCart className="w-5 h-5" />
                </IconBtn>
              </div>
            </div>

            <div className="md:hidden pb-2">
              <div className="flex items-center gap-2">
                <SearchBox className="flex-1" autoFocusKey={location.pathname} />
                <button
                  onClick={() => setGovModal(true)}
                  aria-label="عنوان التوصيل"
                  className="min-w-[40px] min-h-[40px] grid place-items-center rounded-md bg-[#232F3E] text-[#FF9900]"
                >
                  <MapPin className="w-5 h-5" />
                </button>
              </div>
              <div className="text-[10.5px] text-neutral-300 mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#FF9900]" />
                التوصيل الى {gov} — {STORE.branch}
              </div>
            </div>
          </div>
        </div>

        <nav className="bg-[#232F3E] text-white">
          <div className="max-w-[1600px] mx-auto px-1 md:px-4 flex items-center gap-0.5 overflow-x-auto no-scrollbar h-10">
            <button
              onClick={() => setDrawer(true)}
              className="flex items-center gap-1.5 whitespace-nowrap px-2 py-1 rounded-sm hover:outline hover:outline-1 hover:outline-white/70 text-[12.5px] font-bold shrink-0"
            >
              <Menu className="w-4 h-4" /> كل الاقسام
            </button>
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/c/${c.id}`}
                className={`whitespace-nowrap px-2.5 py-1 rounded-sm hover:outline hover:outline-1 hover:outline-white/70 text-[12.5px] shrink-0 ${
                  location.pathname === `/c/${c.id}` ? 'outline outline-1 outline-[#FF9900]' : ''
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {shell && drawer
        ? createPortal(
            <div className="fixed inset-0 z-[70] flex" role="dialog" aria-modal="true">
              <div className="absolute inset-0 bg-black/55" onClick={() => setDrawer(false)} />
              <div className="relative w-[86%] max-w-[330px] h-full bg-white shadow-2xl overflow-y-auto rise">
                <div className="bg-[#232F3E] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded-full bg-[#FF9900] grid place-items-center">
                      <User className="w-5 h-5 text-[#131921]" />
                    </span>
                    <div className="leading-tight">
                      <div className="text-[14px] font-bold">
                        {user ? `اهلاً، ${user.displayName || user.email || 'عميلنا'}` : 'اهلاً بك'}
                      </div>
                      <button
                        onClick={() => {
                          setDrawer(false)
                          if (!user) signIn()
                          else navigate('/account')
                        }}
                        className="text-[11px] text-[#FF9900] font-bold"
                      >
                        {user ? 'ادارة حسابك' : 'سجّل الدخول / حساب جديد'}
                      </button>
                    </div>
                  </div>
                  <button onClick={() => setDrawer(false)} aria-label="اغلاق" className="p-2">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="px-4 py-3 border-b border-neutral-200">
                  <div className="text-[12px] text-neutral-500 mb-1">التوصيل الى</div>
                  <button
                    onClick={() => {
                      setDrawer(false)
                      setGovModal(true)
                    }}
                    className="flex items-center gap-2 text-[13px] font-bold text-[#0066c0]"
                  >
                    <MapPin className="w-4 h-4" /> {gov}
                  </button>
                </div>

                <div className="py-2">
                  <div className="px-4 py-2 text-[15px] font-extrabold font-display text-[#0F1111]">
                    اقسام المتجر
                  </div>
                  {categories.map((c) => (
                    <Link
                      key={c.id}
                      to={`/c/${c.id}`}
                      onClick={() => setDrawer(false)}
                      className="flex items-center justify-between px-4 py-2.5 text-[13.5px] text-[#0F1111] hover:bg-[#f3f4f5] border-b border-neutral-100"
                    >
                      {c.name}
                      <ChevronLeft className="w-4 h-4 text-neutral-400" />
                    </Link>
                  ))}
                </div>

                <div className="py-2 border-t border-neutral-200">
                  <div className="px-4 py-2 text-[15px] font-extrabold font-display">مساعدتك</div>
                  {[
                    { to: '/account', label: 'حسابي' },
                    { to: '/orders', label: 'الطلبات السابقة' },
                    { to: '/favorites', label: 'قايمة المفضلة' },
                  ].map((l) => (
                    <Link
                      key={l.to}
                      to={l.to}
                      onClick={() => setDrawer(false)}
                      className="flex items-center justify-between px-4 py-2.5 text-[13.5px] hover:bg-[#f3f4f5] border-b border-neutral-100"
                    >
                      {l.label}
                      <ChevronLeft className="w-4 h-4 text-neutral-400" />
                    </Link>
                  ))}
                  {owner ? (
                    <Link
                      to="/admin"
                      onClick={() => setDrawer(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-[13.5px] font-bold text-[#0066c0] hover:bg-[#f3f4f5]"
                    >
                      <LayoutDashboard className="w-4 h-4" /> لوحة تحكم المتجر
                    </Link>
                  ) : null}
                </div>

                <div className="px-4 py-4 text-[11.5px] text-neutral-500 leading-5">
                  <div className="font-bold text-[#0F1111]">{STORE.name} — {STORE.latin}</div>
                  <div>{STORE.slogan} · {STORE.since}</div>
                  <div>{STORE.branch}</div>
                  <div dir="ltr" className="text-right">{STORE.phone}</div>
                </div>
              </div>
            </div>,
            shell,
          )
        : null}

      {shell && govModal
        ? createPortal(
            <div
              className="fixed inset-0 z-[80] flex items-end md:items-center justify-center bg-black/50 p-0 md:p-6"
              style={{ height: 'var(--visual-height, 100dvh)' }}
            >
              <div
                className="w-full md:max-w-md bg-white rounded-t-2xl md:rounded-2xl shadow-2xl overflow-y-auto"
                style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 2rem)' }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 sticky top-0 bg-white">
                  <h3 className="font-display font-extrabold text-[15px]">اختر محافظة التوصيل</h3>
                  <button onClick={() => setGovModal(false)} aria-label="اغلاق" className="p-2">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-3 grid grid-cols-2 gap-2">
                  {GOVERNORATES.map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        setGov(g)
                        setGovModal(false)
                      }}
                      className={`text-[13px] py-2.5 px-2 rounded-md border transition-colors ${
                        gov === g
                          ? 'border-[#FF9900] bg-[#FF9900]/10 font-bold'
                          : 'border-neutral-200 hover:bg-[#f3f4f5]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>,
            shell,
          )
        : null}
    </>
  )
}
