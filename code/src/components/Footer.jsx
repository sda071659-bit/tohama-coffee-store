import { Link } from 'react-router-dom'
import { Coffee, Phone, MapPin, MessageCircle, Clock, ChevronUp } from 'lucide-react'
import { STORE } from '../seed'
import { useCatalog } from '../hooks/useCatalog'
import { share } from '../lib/share'

export default function Footer() {
  const { categories } = useCatalog()

  return (
    <footer className="mt-8 bg-[#232F3E] text-white">
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="w-full bg-[#37475A] hover:bg-[#485769] py-3 text-[13px] font-bold flex items-center justify-center gap-1.5"
      >
        <ChevronUp className="w-4 h-4" /> العودة الى اعلى الصفحة
      </button>

      <div className="max-w-[1600px] mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-[12.5px]">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-9 h-9 rounded-md bg-[#FF9900] grid place-items-center">
              <Coffee className="w-5 h-5 text-[#131921]" />
            </span>
            <div className="leading-none">
              <div className="font-display font-extrabold text-[15px]">{STORE.name}</div>
              <div className="text-[8.5px] tracking-[0.22em] text-[#FF9900] font-bold mt-1">{STORE.latin}</div>
            </div>
          </div>
          <p className="text-neutral-300 leading-6">
            {STORE.slogan} — {STORE.since}. توليفات محمّصة وادوات تحضير قهوة باسعار الجملة.
          </p>
        </div>

        <div>
          <h4 className="font-bold mb-3 text-[13.5px]">تسوّق</h4>
          <ul className="space-y-2 text-neutral-300">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link to={`/c/${c.id}`} className="hover:text-white hover:underline">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-3 text-[13.5px]">حسابك</h4>
          <ul className="space-y-2 text-neutral-300">
            <li><Link to="/account" className="hover:text-white hover:underline">حسابي</Link></li>
            <li><Link to="/orders" className="hover:text-white hover:underline">الطلبات السابقة</Link></li>
            <li><Link to="/favorites" className="hover:text-white hover:underline">المفضلة</Link></li>
            <li><Link to="/cart" className="hover:text-white hover:underline">سلة التسوق</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-3 text-[13.5px]">تواصل معنا</h4>
          <ul className="space-y-2.5 text-neutral-300">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#FF9900] shrink-0 mt-0.5" />
              <span>{STORE.branch}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#FF9900] shrink-0" />
              <a href={`tel:${STORE.phone}`} dir="ltr">{STORE.phone}</a>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FF9900] shrink-0" />
              <span>{STORE.hours}</span>
            </li>
            <li>
              <button
                onClick={() => share.whatsapp(STORE.whatsapp, `مرحباً ${STORE.name}، اريد الاستفسار عن منتجاتكم`)}
                className="btn-yellow text-[#0F1111] rounded-full px-3 py-2 font-bold flex items-center gap-1.5 w-full justify-center mt-1"
              >
                <MessageCircle className="w-4 h-4" /> واتساب خدمة العملاء
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-[11px] text-neutral-400 px-4 leading-5">
        © {new Date().getFullYear()} {STORE.name} — {STORE.latin}. جميع الاسعار بالجنيه المصري.
        <br />
        صور المنتجات من Unsplash — الحقوق محفوظة لمصوريها.
      </div>
    </footer>
  )
}
