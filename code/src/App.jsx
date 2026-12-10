import { useEffect, useRef } from 'react'
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Coffee, CupSoda, Home as HomeIcon, ShoppingCart, User } from 'lucide-react'
import { CartProvider, useCart } from './hooks/useCart'
import { FavoritesProvider } from './hooks/useFavorites'
import SiteHeader from './components/SiteHeader'
import Footer from './components/Footer'
import Home from './pages/Home'
import Category from './pages/Category'
import Product from './pages/Product'
import Search from './pages/Search'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import Account from './pages/Account'
import Favorites from './pages/Favorites'
import Admin from './pages/Admin'

function ScrollReset({ scrollRef }) {
  const { pathname, search } = useLocation()
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
    window.scrollTo(0, 0)
  }, [pathname, search])
  return null
}

const TABS = [
  { to: '/', label: 'الرييسية', icon: HomeIcon },
  { to: '/c/beans', label: 'التوليفات', icon: Coffee },
  { to: '/c/drinks', label: 'المشروبات', icon: CupSoda },
  { to: '/cart', label: 'السلة', icon: ShoppingCart, cart: true },
  { to: '/account', label: 'حسابي', icon: User },
]

function BottomNav() {
  const { pathname } = useLocation()
  const cart = useCart()
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#131921] text-white border-t border-white/10 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="flex items-stretch">
        {TABS.map((t) => {
          const active = pathname === t.to || (t.to !== '/' && pathname.startsWith(t.to))
          const Icon = t.icon
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2 min-h-[56px] ${
                active ? 'text-[#FF9900]' : 'text-neutral-300'
              }`}
            >
              <span className="relative">
                <Icon className="w-[22px] h-[22px]" />
                {t.cart && cart.count > 0 ? (
                  <span className="absolute -top-1.5 -right-2 bg-[#FF9900] text-[#131921] text-[9.5px] font-extrabold rounded-full min-w-[15px] h-[15px] px-1 grid place-items-center">
                    {cart.count > 99 ? '99+' : cart.count}
                  </span>
                ) : null}
              </span>
              <span className="text-[10px] font-medium">{t.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

const APP_MODE = String(import.meta.env.VITE_APP_MODE || 'all').trim().toLowerCase()

function AdminShell() {
  useEffect(() => {
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'
    document.title = 'لوحة تحكم بن تهامة – TOHAMA COFFEE'
  }, [])

  return (
    <div className="h-full flex flex-col bg-[#EAEDED]">
      <main className="flex-1 min-h-0 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Admin />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/*" element={<Admin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

function Shell() {
  const scrollRef = useRef(null)

  useEffect(() => {
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'
  }, [])

  return (
    <div className="h-full flex flex-col bg-[#EAEDED]">
      <SiteHeader />
      <main
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-0"
      >
        <ScrollReset scrollRef={scrollRef} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/c/:cat" element={<Category />} />
          <Route path="/p/:id" element={<Product />} />
          <Route path="/search" element={<Search />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/account" element={<Account />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/*" element={<Admin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </main>
      <BottomNav />
    </div>
  )
}

export default function App() {
  if (APP_MODE === 'admin') {
    return (
      <HashRouter>
        <AdminShell />
      </HashRouter>
    )
  }

  return (
    <HashRouter>
      <CartProvider>
        <FavoritesProvider>
          <Shell />
        </FavoritesProvider>
      </CartProvider>
    </HashRouter>
  )
}
