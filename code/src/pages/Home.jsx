import { Link } from 'react-router-dom'
import { ChevronLeft, MessageCircle, Phone, ShieldCheck, Truck, Sparkles } from 'lucide-react'
import { useCatalog } from '../hooks/useCatalog'
import { useLiveShared } from '../lib/useLive'
import { STORE, startingPrice, isBagImage } from '../seed'
import { catIcon } from '../components/catIcon'
import ProductCard from '../components/ProductCard'
import ProductImage from '../components/ProductImage'
import Rail from '../components/Rail'

const HERO = {
  title: 'بن تهامة — اسم لها تاريخ',
  subtitle: 'منذ 1999 نحمّص ونطحن التوليفة طازجة باسعار الجملة، مع ادوات تحضير ومشروبات لكل عشاق القهوة.',
  image: '/store-images/hero-banner.webp',
  cta: 'تسوّق التوليفات الان',
}

export default function Home() {
  const { products, categories } = useCatalog()
  const { data: bannerRows } = useLiveShared('banners')
  const banner = (bannerRows || []).find((b) => b.id === 'home') || HERO

  const pick = (list, n = 12) => list.slice(0, n)
  const best = products.filter((p) => p.badge === 'best')
  const featured = products.filter((p) => p.badge === 'featured')
  const fresh = products.filter((p) => p.badge === 'new')
  const cheapest = [...products].sort((a, b) => startingPrice(a) - startingPrice(b))

  const spotlight = ['beans', 'pure', 'drinks', 'sauce'].map((id) => {
    const cat = categories.find((c) => c.id === id)
    const items = products.filter((p) => p.cat === id)
    return { cat, items }
  })

  const recommended = pick(
    [...best, ...featured, ...fresh, ...products].filter(
      (p, i, arr) => arr.findIndex((x) => x.id === p.id) === i,
    ),
    12,
  )

  return (
    <div className="max-w-[1600px] mx-auto w-full px-2 md:px-4 pt-2 md:pt-3">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-lg md:rounded-xl bg-[#131921] rise">
        <div className="relative h-[240px] sm:h-[300px] md:h-[380px]">
          <ProductImage image={banner.image} name="بن تهامة" imgClassName="object-cover -scale-x-100" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#131921]/95 via-[#131921]/75 to-[#131921]/20 md:to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-4 md:px-10 max-w-[560px]">
            <span className="inline-flex w-fit items-center gap-1.5 bg-[#FF9900]/15 border border-[#FF9900]/40 text-[#FFD814] text-[10.5px] font-bold px-2.5 py-1 rounded-full mb-2">
              <Sparkles className="w-3 h-3" /> {STORE.since}
            </span>
            <h1 className="font-display font-extrabold text-white text-[24px] sm:text-[30px] md:text-[42px] leading-tight">
              {banner.title}
            </h1>
            <p className="text-neutral-200 text-[12px] md:text-[14.5px] leading-6 mt-2 max-w-[440px]">
              {banner.subtitle}
            </p>
            <div className="flex flex-wrap gap-2 mt-3 md:mt-5">
              <Link
                to="/c/beans"
                className="btn-orange text-[#0F1111] font-bold text-[13px] md:text-[14px] px-5 py-2.5 rounded-full shadow-md active:scale-[0.98] transition-transform"
              >
                {banner.cta || 'تسوّق الان'}
              </Link>
              <Link
                to="/c/drinks"
                className="border border-white/40 text-white font-bold text-[13px] md:text-[14px] px-5 py-2.5 rounded-full hover:bg-white/10"
              >
                مشروبات الكافيه
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Spotlight cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 -mt-8 md:-mt-14 relative z-10 px-1 md:px-2">
        {spotlight.map(({ cat, items }, idx) =>
          cat ? (
            <div
              key={cat.id}
              className="card p-3.5 flex flex-col rise"
              style={{ animationDelay: `${idx * 70}ms` }}
            >
              <h3 className="font-display font-extrabold text-[15.5px] md:text-[16px] mb-2">{cat.name}</h3>
              <Link to={`/c/${cat.id}`} className="block aspect-[4/3] rounded-md overflow-hidden bg-white border border-neutral-100">
                <ProductImage
                  image={items[0]?.image}
                  name={cat.name}
                  crop={items[0]?.crop}
                  contain={!!items[0] && !items[0].crop && (items[0].fit === 'contain' || isBagImage(items[0].image))}
                />
              </Link>
              <div className="mt-2 space-y-1 flex-1">
                {items.slice(1, 4).map((p) => (
                  <Link
                    key={p.id}
                    to={`/p/${p.id}`}
                    className="block text-[12px] text-[#0066c0] hover:text-[#c45500] hover:underline truncate"
                  >
                    {p.name}
                  </Link>
                ))}
              </div>
              <Link to={`/c/${cat.id}`} className="link-blue text-[12.5px] font-bold mt-2">
                تسوّق الان
              </Link>
            </div>
          ) : null,
        )}
      </section>

      {/* Category strip */}
      <section className="card mt-4 p-3 md:p-4">
        <div className="flex items-baseline justify-between mb-2.5">
          <h2 className="font-display font-extrabold text-[16px] md:text-[19px]">تسوّق حسب القسم</h2>
          <span className="text-[11.5px] text-neutral-500">{categories.length} قسماً</span>
        </div>
        <div className="rail flex gap-2 md:gap-3 overflow-x-auto pb-1 -mx-1 px-1">
          {categories.map((c) => {
            const Icon = catIcon(c.id)
            return (
              <Link
                key={c.id}
                to={`/c/${c.id}`}
                className="w-[104px] md:w-[132px] shrink-0 border border-neutral-200 rounded-lg p-2.5 flex flex-col items-center gap-1.5 hover:border-[#FF9900] hover:bg-[#FFF9EF] transition-colors"
              >
                <span className="w-11 h-11 rounded-full bg-[#FFF3E0] grid place-items-center">
                  <Icon className="w-5 h-5 text-[#C45500]" />
                </span>
                <span className="text-[11.5px] md:text-[12px] font-bold text-center leading-4 text-[#0F1111] line-clamp-2">
                  {c.name}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <Rail title="الاكثر مبيعاً" subtitle="اختيارات عملاينا الاكثر طلباً" items={best} moreTo="/c/beans" />
      <Rail title="منتجات مميزة" subtitle="افضل ما في المتجر من توليفات وادوات" items={featured} moreTo="/c/copper" />
      <Rail title="وصل حديثاً" subtitle="احدث الاضافات الى رفوف بن تهامة" items={fresh} moreTo="/c/beans" />
      <Rail
        title="اوفر الاسعار"
        subtitle="اقل الاسعار في المتجر — بدون اي خصومات وهمية"
        items={cheapest}
        moreTo="/search"
      />

      {/* Brand band */}
      <section className="mt-4 rounded-lg overflow-hidden bg-[#232F3E] text-white">
        <div className="grid md:grid-cols-3">
          <div className="p-5 md:col-span-2">
            <h2 className="font-display font-extrabold text-[20px] md:text-[26px] leading-tight">
              {STORE.slogan}
            </h2>
            <p className="text-neutral-300 text-[12.5px] md:text-[13.5px] leading-6 mt-2 max-w-[620px]">
              بدات رحلة {STORE.name} في {STORE.since.replace('تاسست منذ ', '')} من فرعنا في كفر الشيخ،
              ونفس الوصفة: توليفة تُحمّص وتُطحن طازجة، واسعار جملة للجميع، واختيار سادة او محوج كما تحب.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 max-w-[520px]">
              {[
                ['1999', 'بداية الحكاية'],
                [String(categories.length), 'قسماً للمنتجات'],
                ['D / S', 'حجمان للمشروبات'],
              ].map(([big, small]) => (
                <div key={small} className="border border-white/15 rounded-md px-2 py-2 text-center">
                  <div className="font-display font-extrabold text-[#FF9900] text-[16px] md:text-[19px]">{big}</div>
                  <div className="text-[10.5px] text-neutral-300 mt-0.5">{small}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-[#131921] p-5 flex flex-col justify-center gap-3">
            {[
              [Truck, `توصيل داخل ${STORE.branch.split(' – ')[0]} والمحافظات`],
              [ShieldCheck, 'اسعار جملة معلنة وبدون رسوم خفية'],
              [MessageCircle, 'تاكيد الطلب على واتساب مباشرة'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-start gap-2 text-[12px] md:text-[12.5px] text-neutral-200">
                <Icon className="w-[18px] h-[18px] text-[#FF9900] shrink-0" />
                <span>{text}</span>
              </div>
            ))}
            <a href={`tel:${STORE.phone}`} dir="ltr" className="text-[#FFD814] font-bold text-[13px] flex items-center gap-1.5">
              <Phone className="w-4 h-4" /> {STORE.phone}
            </a>
          </div>
        </div>
      </section>

      {/* Recommendation grid */}
      <section className="mt-4">
        <div className="card p-3 md:p-5">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-display font-extrabold text-[17px] md:text-[21px]">مقترحات لك من بن تهامة</h2>
            <Link to="/search?q=" className="link-blue text-[12.5px] font-bold hidden sm:block">
              تصفّح الكل
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {recommended.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
