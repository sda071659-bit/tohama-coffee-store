// بن تهامة – TOHAMA COFFEE — catalog seed data
// The app reads products/categories from the live database; this file is the
// initial seed used once and the read-only fallback if the catalog is empty.

export const STORE = {
  name: 'بن تهامة',
  latin: 'TOHAMA COFFEE',
  slogan: 'اسم لها تاريخ',
  since: 'تاسست منذ 1999',
  branch: 'فرع كفر الشيخ – كفر الشيخ – محافظة كفر الشيخ',
  phone: '01093919995',
  whatsapp: '201093919995',
  hours: 'يوميا من 10 صباحا حتى 12 منتصف الليل',
}

// انستا باي: بيانات حساب الاستلام يضيفها صاحب المتجر من لوحة التحكم
// (تبويب «تحويلات انستا باي») وتُحفظ في settings/instapay — لا بيانات افتراضية.
// لا يُعتبر الطلب مدفوعاً الا بعد مراجعة صاحب المتجر للتحويل من لوحة التحكم.
export const INSTAPAY_LABEL = 'انستا باي (InstaPay)'
export const INSTAPAY_EMPTY = { address: '', phone: '', holder: '', link: '' }
export const instapayReady = (cfg) => !!(cfg && (String(cfg.address || '').trim() || String(cfg.phone || '').trim()))

// اسم وسيلة الدفع المحفوظة على الطلب (الطلبات القديمة تحتفظ بوسيلتها كما هي)
export const payMethodLabel = (m) => (m === 'instapay' ? 'انستا باي' : m === 'vodafone' ? 'فودافون كاش' : 'الدفع عند الاستلام')

// مشروبات بحجم واحد — بلا اختيار سنجل / دبل
export const SINGLE_SIZE_DRINKS = ['dr-cappuccino']

// اعدادات الدفع عند الاستلام والعربون.
// القيمة الافتراضية 0 = العربون غير مفعّل حتى يحدده صاحب المتجر من لوحة التحكم
// (تبويب «العربون»): الحد الادنى للطلب، وقيمة العربون مبلغاً ثابتاً او نسبة من الاجمالي.
export const CHECKOUT_DEFAULTS = {
  depositThreshold: 150,
  depositType: 'percent', // percent | fixed
  depositValue: 0,
}

// قيمة العربون المستحقة على اجمالي طلب معين (0 = لا يحتاج عربوناً)
export const depositFor = (total, cfg) => {
  const sum = Number(total) || 0
  const threshold = Number(cfg?.depositThreshold ?? CHECKOUT_DEFAULTS.depositThreshold)
  const type = cfg?.depositType === 'fixed' ? 'fixed' : 'percent'
  const value = Number(cfg?.depositValue ?? 0)
  if (!(value > 0)) return 0
  if (sum < (Number.isFinite(threshold) ? threshold : 0)) return 0
  const raw = type === 'fixed' ? value : (sum * value) / 100
  return Math.min(Math.round(raw * 100) / 100, sum)
}

// لا تُعرض أي صورة جاهزة لاي منتج: كل منتج يُعرض ببطاقة نظيفة تحمل اسمه.
// صور المنتجات الحقيقية تُضاف من لوحة التحكم كلصق رابط https:// على المنتج.
export const BAG_IMAGE = ''

const BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/'
const BASE_PREFIX = BASE_URL.replace(/\/+$/, '')

export const assetUrl = (p) => {
  if (!p) return ''
  if (/^https?:\/\//i.test(p)) return p
  if (p.startsWith('/store-images/')) return `${BASE_PREFIX}${p}`
  return p
}

export const isBagImage = (img) => {
  if (!img) return true
  if (/^https?:\/\//i.test(img)) return false
  if (img.startsWith('/store-images/')) return false
  if (BASE_PREFIX && img.startsWith(`${BASE_PREFIX}/store-images/`)) return false
  return true
}

export const photoUrl = (key) => {
  if (!key) return ''
  if (/^https?:\/\//i.test(key)) return key
  if (key.startsWith('/store-images/')) return assetUrl(key)
  if (BASE_PREFIX && key.startsWith(`${BASE_PREFIX}/store-images/`)) return key
  return ''
}
export const photoCredit = () => ''

// لا كلمات محفوظة: كل الهمزات تُزال (إسبريسو ← اسبرسو، إثيوبي ← اثيوبي)
const KEEP = []
const TOKEN = '\u0001'

// ازالة الهمزات من النص مع الحفاظ على الكلمات المحددة
export const deH = (s) => {
  if (typeof s !== 'string' || !s) return s
  let t = s
  KEEP.forEach((w, i) => {
    t = t.split(w).join(`${TOKEN}${i}${TOKEN}`)
  })
  t = t.replace(/[أإآ]/g, 'ا').replace(/ئ/g, 'ي').replace(/ؤ/g, 'و')
  KEEP.forEach((w, i) => {
    t = t.split(`${TOKEN}${i}${TOKEN}`).join(w)
  })
  return t
}

// تصحيح الكتابة الثابتة: «نسبرسو» و«اسبرسو» بهذا الشكل في كل مكان
export const fixSpelling = (s) => {
  const t = deH(s)
  if (typeof t !== 'string' || !t) return t
  return t
    .replace(/نسبريسو/g, 'نسبرسو')
    .replace(/اسبريسو/g, 'اسبرسو')
    .replace(/إسبرسو/g, 'اسبرسو')
    .replace(/افريست/g, 'افرست')
    .replace(/اكسيبشن|اكسيتشن/g, 'اكسبشن')
    .replace(/كولمبي/g, 'كولومبي')
}

// اسماء منتجات المشروبات الصحيحة (لا يوجد مشروب اسمه نوتيلا او شيكولاتة).
// تُطبَّق فقط لو كان الاسم المحفوظ هو الاسم القديم، فاي تعديل من لوحة التحكم يُحترم.
export const NAME_FIXES = {
  'dr-french': { from: 'قهوة فرنسي', to: 'قهوة فرنسي كلاسيك' },
  'dr-hazelnut': { from: 'بندق', to: 'قهوة فرنسي بطعم البندق' },
  'dr-nutella': { from: 'نوتيلا', to: 'قهوة فرنسي بطعم بندق قطع' },
  'dr-mocha-french': { from: 'موكا (فرنسي)', to: 'قهوة فرنسي بطعم الموكا' },
  'dr-caramel': { from: 'كراميل', to: 'قهوة فرنسي بطعم الكراميل' },
  'dr-chocolate': { from: 'شيكولاتة', to: 'تورينو' },
  'cu-serv-royal-plain': { from: 'سبرتايه نحاس ملكي', to: 'سبرتايه نحاس ملكي 1 مخرج' },
}

// تعديل سعر منتج محفوظ بالسعر القديم — يُطبَّق فقط لو كان السعر المحفوظ هو القديم،
// فاي تعديل للسعر من لوحة التحكم يُحترم.
export const PRICE_FIXES = {
  'cu-serv-royal-plain': { from: 690, price: 750 },
}

// الاسم المعروض لمنتج: التصحيح الاملائي + الاسم الصحيح للمشروب
export const fixName = (id, name) => {
  const n = fixSpelling(name)
  const fix = NAME_FIXES[String(id || '')]
  if (fix && typeof n === 'string' && n.trim() === deH(fix.from)) return fix.to
  return n
}

// ترتيب التوليفات الثابت في كل اماكن العرض
export const BLEND_ORDER = [
  'beans-fateh',
  'beans-wasat',
  'beans-ghamek',
  'beans-makhsoos',
  'beans-excite',
  'beans-global',
  'beans-espresso',
  'beans-everest',
  'beans-amazon',
]

export const blendRank = (p) => {
  const i = BLEND_ORDER.indexOf(String(p?.id || ''))
  return i === -1 ? BLEND_ORDER.length : i
}

// ترتيب قائمة: التوليفات حسب BLEND_ORDER، وباقي المنتجات بترتيبها كما هو
export const sortBlends = (list) => {
  const blends = list.filter((p) => p.cat === 'beans').sort((a, b) => blendRank(a) - blendRank(b))
  let k = 0
  return list.map((p) => (p.cat === 'beans' ? blends[k++] : p))
}

// قسم «الأدوات المختصة» ومنتجاته المنقولة من قسم الأدوات النحاسية
export const SPECIALTY_CATEGORY = {
  id: 'specialty',
  name: 'ادوات القهوه المختصه',
  order: 4.5,
  blurb: 'بيتشر وتامب وادوات تحضير القهوة المختصة',
}
export const SPECIALTY_GROUP = 'ادوات القهوه المختصه'
export const MOVED_TO_SPECIALTY = ['br-pitcher', 'ba-nespresso', 'br-pitcher-950']

// منتجات مسحوبة من عرض المتجر (محفوظة في قاعدة البيانات ولم تُحذف).
// لا تظهر في المتجر ولا في البحث ولا في القوايم، وتعود بمجرد ازالتها من هذه القائمة.
// «سبرتاية ملكي واحد مخرج» محذوفة من المتجر نهائياً.
export const HIDDEN_PRODUCTS = ['cu-serv-royal', 'cu-cezve']

// اقسام الشريط الرييسي — خمسة اقسام فقط.
// المناشئ (البرازيلي/الاثيوبي/الكولمبي/الهندي) ليست اقساماً: هي منتجات داخل «البن الصافي».
export const CATEGORIES = [
  {
    id: 'beans',
    name: 'التوليفات',
    order: 1,
    blurb: 'توليفات محمصة سادة او محوج — اختر الوزن من 125 جرام',
  },
  {
    id: 'pure',
    name: 'البن الصافي',
    order: 2,
    blurb: 'برازيلي، اثيوبي، كولومبي، هندي — اختر الوزن من 50 جرام',
  },
  { id: 'drinks', name: 'المشروبات', order: 3, blurb: 'مشروبات ساخنة بالحجمين D و S' },
  { id: 'copper', name: 'الأدوات النحاسية', order: 4, blurb: 'سبورتايهات وكنكات وادوات نحاس وادوات باريستا' },
  { id: 'specialty', name: 'ادوات القهوه المختصه', order: 4.5, blurb: 'بيتشر وتامب وادوات تحضير القهوة المختصة' },
  { id: 'sauce', name: 'مستلزمات الكافيهات', order: 5, blurb: 'صوصات شوكليت وكراميل وبيوريه فواكه' },
]

// اقسام محذوفة نهائياً من المتجر — تُستبعد من العرض والبحث وكل القوايم.
// منتجاتها محفوظة في قاعدة البيانات ولم تُحذف، وتعود بمجرد تغيير قسمها من لوحة التحكم.
export const RETIRED_CATEGORIES = ['brazil', 'ethiopia', 'colombia', 'india', 'instant', 'barista', 'supplies', 'french']

// مجموعات محذوفة نهائياً من المتجر (قسم التوليفات الفرنساويه).
// منتجاتها محفوظة ولم تُحذف، وتظهر في لوحة التحكم، وتعود للمتجر بمجرد
// تغيير اسمها في خانة «المجموعة» لاي منتج منها.
export const RETIRED_GROUPS = ['فرنساوي']

// اسم قديم لمجموعة تُعرض باسم جديد (الصفوف المحفوظة تحتفظ بالاسم القديم).
export const RENAMED_GROUPS = {
  'الصوصات والبيوريه': 'مستلزمات الكافيهات',
  'الصوصات البيوريه': 'مستلزمات الكافيهات',
  'صافي': 'التوليفات',
  'الادوات المختصة': 'ادوات القهوه المختصه',
}

export const renameGroupName = (name) => {
  const n = fixSpelling(typeof name === 'string' ? name : '')
  return RENAMED_GROUPS[n] || n
}

const BL = 'صافي'
const FR = 'فرنساوي'
const PU = 'البن الصافي'
const IN = 'القهوة سريعة الذوبان'
const DR = 'المشروبات'
const CU = 'الأدوات النحاسية'
const BA = 'ادوات القهوة المختصة'
const SA = 'مستلزمات الكافيهات'
const BAG = 'ادوات الباريستا'
const SU = 'مستلزمات الكافيهات'

const B = (id, name, group, perKg, spicedPerKg, badge) => ({
  id,
  name,
  cat: 'beans',
  group,
  perKg,
  spicedPerKg: spicedPerKg ?? null,
  unit: 'kg',
  image: '',
  badge: badge || null,
  visible: true,
})

const P = (id, name, cat, group, price, badge) => ({
  id,
  name,
  cat,
  group,
  price,
  unit: 'piece',
  image: '',
  badge: badge || null,
  visible: true,
})

const SEED_PRODUCTS = [
  // ── التوليفات — صافي (سعر الكيلو) ──
  B('beans-fateh', 'توليفة فاتح', BL, 600, 680, 'best'),
  B('beans-wasat', 'توليفة وسط', BL, 600, 680, 'best'),
  B('beans-ghamek', 'توليفة غامق', BL, 640, 720),
  B('beans-makhsoos', 'توليفة مخصوص', BL, 640, 720, 'featured'),
  B('beans-excite', 'توليفة اكسبشن', BL, 680, null, 'featured'),
  B('beans-everest', 'توليفة افرست', BL, 920, 1000, 'featured'),
  B('beans-amazon', 'توليفة امازون', BL, 640, 720),
  B('beans-global', 'توليفة جلوبال', BL, 720, 800),
  B('beans-espresso', 'توليفة اسبرسو', BL, 800, null),

  // ── التوليفات — فرنساوي (سعر الكيلو، بدون تحويجة) ──
  B('fr-classic', 'كلاسيك', FR, 520, null, 'best'),
  B('fr-hazelnut', 'بندق', FR, 520, null),
  B('fr-caramel', 'كراميل', FR, 520, null),
  B('fr-mocha', 'موكا', FR, 560, null),
  B('fr-apple', 'شيشة تفاح', FR, 560, null, 'new'),
  B('fr-torino', 'تورينو', FR, 580, null),
  B('fr-hazelnut-pieces', 'بندق قطع', FR, 600, null),
  B('fr-coffee-mix', 'كوفي مكس', FR, 600, null),

  // ── البن الصافي (مناشئ) ──
  {
    id: 'beans-brazilian',
    name: 'البن البرازيلي',
    cat: 'pure',
    group: PU,
    origin: 'برازيلي',
    perKg: 600,
    spicedPerKg: 720,
    unit: 'kg',
    image: '',
    badge: 'best',
    visible: true,
  },
  {
    id: 'beans-habashi',
    name: 'البن الاثيوبي',
    cat: 'pure',
    group: PU,
    origin: 'إثيوبي',
    perKg: 640,
    spicedPerKg: 760,
    unit: 'kg',
    image: '',
    badge: null,
    visible: true,
  },
  {
    id: 'beans-colombian',
    name: 'البن الكولومبي',
    cat: 'pure',
    group: PU,
    origin: 'كولومبي',
    perKg: 1000,
    spicedPerKg: 1120,
    unit: 'kg',
    image: '',
    badge: 'featured',
    visible: true,
  },
  {
    id: 'beans-hindi',
    name: 'البن الهندي',
    cat: 'pure',
    group: PU,
    origin: 'هندي',
    perKg: 560,
    spicedPerKg: null,
    unit: 'kg',
    image: '',
    badge: null,
    visible: true,
  },

  // ── القهوة سريعة الذوبان (سعر الكيلو) ──
  {
    id: 'inst-classic',
    name: 'قهوة سريعة الذوبان كلاسيك',
    cat: 'instant',
    group: IN,
    perKg: 1400,
    unit: 'kg',
    image: '',
    bag: 'احمر',
    badge: 'best',
    visible: true,
  },
  {
    id: 'inst-gold',
    name: 'قهوة سريعة الذوبان جولد',
    cat: 'instant',
    group: IN,
    perKg: 1400,
    unit: 'kg',
    image: '',
    bag: 'ذهبي',
    badge: 'new',
    visible: true,
  },

  // ── المشروبات (D / S) ──
  { id: 'dr-turkish', name: 'قهوة تركي', cat: 'drinks', group: DR, priceD: 40, priceS: 30, unit: 'cup', image: '', badge: 'best', visible: true },
  { id: 'dr-french', name: 'قهوة فرنسي كلاسيك', cat: 'drinks', group: DR, priceD: 50, priceS: 35, unit: 'cup', image: '', visible: true },
  { id: 'dr-nutella', name: 'قهوة فرنسي بطعم بندق قطع', cat: 'drinks', group: DR, priceD: 50, priceS: 35, unit: 'cup', image: '', visible: true },
  { id: 'dr-hazelnut', name: 'قهوة فرنسي بطعم البندق', cat: 'drinks', group: DR, priceD: 50, priceS: 35, unit: 'cup', image: '', visible: true },
  { id: 'dr-caramel', name: 'قهوة فرنسي بطعم الكراميل', cat: 'drinks', group: DR, priceD: 50, priceS: 35, unit: 'cup', image: '', visible: true },
  { id: 'dr-mocha-french', name: 'قهوة فرنسي بطعم الموكا', cat: 'drinks', group: DR, priceD: 50, priceS: 35, unit: 'cup', image: '', visible: true },
  { id: 'dr-chocolate', name: 'تورينو', cat: 'drinks', group: DR, priceD: 50, priceS: 35, unit: 'cup', image: '', visible: true },
  { id: 'dr-espresso', name: 'اسبرسو', cat: 'drinks', group: DR, priceD: 50, priceS: 35, unit: 'cup', image: '', visible: true },
  { id: 'dr-latte', name: 'لاتيه', cat: 'drinks', group: DR, priceD: 55, priceS: 40, unit: 'cup', image: '', badge: 'best', visible: true },
  { id: 'dr-cappuccino', name: 'كابتشينو', cat: 'drinks', group: DR, priceD: 55, priceS: 40, unit: 'cup', image: '', visible: true },
  { id: 'dr-macchiato', name: 'ميكاتو', cat: 'drinks', group: DR, priceD: 55, priceS: 40, unit: 'cup', image: '', visible: true },
  { id: 'dr-flat-white', name: 'فلات وايت', cat: 'drinks', group: DR, priceD: 55, priceS: 40, unit: 'cup', image: '', badge: 'featured', visible: true },
  { id: 'dr-mocha', name: 'موكا', cat: 'drinks', group: DR, priceD: 50, priceS: null, unit: 'cup', image: '', visible: true },
  { id: 'dr-nescafe', name: 'نسكافيه', cat: 'drinks', group: DR, priceD: 40, priceS: null, unit: 'cup', image: '', visible: true },
  { id: 'dr-tea', name: 'شاي', cat: 'drinks', group: DR, priceD: 15, priceS: null, unit: 'cup', image: '', visible: true },
  { id: 'dr-karak', name: 'شاي كرك', cat: 'drinks', group: DR, priceD: 40, priceS: null, unit: 'cup', image: '', badge: 'best', visible: true },
  { id: 'dr-tea-milk', name: 'شاي بلبن', cat: 'drinks', group: DR, priceD: 30, priceS: null, unit: 'cup', image: '', visible: true },
  { id: 'dr-hot-chocolate', name: 'هوت شوكلت', cat: 'drinks', group: DR, priceD: 50, priceS: null, unit: 'cup', image: '', visible: true },

  // ── الأدوات النحاسية ──
  P('cu-serv-4', 'سبرتايه نحاس مقاس 4', 'copper', CU, 290),
  P('cu-serv-3', 'سبرتايه نحاس مقاس 3', 'copper', CU, 260),
  P('cu-serv-2', 'سبرتايه نحاس مقاس 2', 'copper', CU, 230),
  P('cu-tray-gold-mid', 'صينية ستانلس ذهبي وسط', 'copper', CU, 330),
  P('cu-tray-gold-lg', 'صينية ستانلس ذهبي كبيرة', 'copper', CU, 370),
  P('cu-set', 'طقم نحاس مصدف', 'copper', CU, 750, 'featured'),
  P('cu-canak-3', 'كنك نحاس مقاس 3', 'copper', CU, 120),
  P('cu-canak-2', 'كنك نحاس مقاس 2', 'copper', CU, 100),
  P('cu-cezve-3', 'كنكة نحاس تقيل منقوش مقاس 3', 'copper', CU, 230, 'best'),
  P('cu-cezve-2', 'كنكة نحاس تقيل منقوش مقاس 2', 'copper', CU, 210),
  P('cu-sugar-bowl', 'سكرية نحاس', 'copper', CU, 90),
  P('cu-cup-glass', 'كوب نحاس في زجاج', 'copper', CU, 85),
  P('cu-serv-royal', 'سبرتاية ملكي واحد مخرج', 'copper', CU, 750, 'featured'),
  P('cu-serv-royal-2', 'سبرتاية ملكي 2 مخرج', 'copper', CU, 970, 'new'),
  P('cu-serv-royal-plain', 'سبرتايه نحاس ملكي 1 مخرج', 'copper', CU, 750),

  // ── ادوات الباريستا (تظهر داخل قسم الادوات النحاسية) ──
  P('ba-tamper-58', 'تامب مقاس 58', 'barista', BA, 460),
  P('ba-tamp-51', 'تامب ستانلس مقاس 51', 'barista', BA, 350, 'best'),
  P('ba-basket-51', 'باسكت 51 مكشوف', 'barista', BA, 430),
  P('ba-nespresso', 'تامب مخصص لكبسولات نسبرسو', 'specialty', 'ادوات القهوه المختصه', 340),
  P('br-pitcher-350', 'بيتشر 350 مللي', 'barista', BA, 290),
  P('br-pitcher', 'بيتشر 550 مللي', 'specialty', 'ادوات القهوه المختصه', 320),
  P('br-pitcher-950', 'بيتشر 950', 'specialty', 'ادوات القهوه المختصه', 380, 'new'),
  P('br-filter-cone', 'قمع فلتر لاستخلاص القهوة', 'barista', BA, 450),
  P('br-french-press', 'فرنش بريس 300 مللي', 'barista', BA, 300, 'best'),
  P('br-v60', 'اداة تحضير V60', 'barista', BA, 1650, 'featured'),
  P('ex-moka-1', 'موكا بوت مقاس 1', 'barista', BA, 290),
  P('ex-moka-color-1', 'موكا بوت الوان مقاس 1', 'barista', BA, 320),
  P('ex-moka-2', 'موكا بوت مقاس 2', 'barista', BA, 340),
  P('ex-moka-color', 'موكا بوت الوان مقاس 2', 'barista', BA, 370, 'new'),
  P('ex-moka-3', 'موكا بوت مقاس 3', 'barista', BA, 390),
  P('ex-moka-color-3', 'موكا بوت الوان مقاس 3', 'barista', BA, 340),
  P('ex-dallah-glass', 'دلة زجاج', 'barista', BA, 970, 'featured'),

  // ── الصوصات والبيوريه ──
  P('sa-sama-spread', 'شيكولاتة سبريد سما', 'sauce', SA, 165),
  P('sa-sama-white', 'شيكولاتة بيضاء سبريد سما', 'sauce', SA, 170),
  P('sa-chocolate', 'صوص شوكليت', 'sauce', SA, 185, 'best'),
  P('sa-caramel', 'صوص كراميل', 'sauce', SA, 185),
  P('sa-watermelon', 'صوص بيوريه بطيخ', 'sauce', SA, 180),
  P('sa-blueberry', 'صوص بيوريه بلوبيري', 'sauce', SA, 180),
  P('sa-strawberry', 'صوص بيوريه فراولة', 'sauce', SA, 180),
  P('sa-peach', 'صوص بيوريه خوخ', 'sauce', SA, 180),
  P('sa-kiwi', 'صوص بيوريه كيوي', 'sauce', SA, 180),
  P('sa-mango', 'صوص بيوريه مانجو', 'sauce', SA, 180),
  P('sa-pineapple', 'صوص بيوريه اناناس', 'sauce', SA, 180),
  P('sa-passionfruit', 'صوص بيوريه باشن فروت', 'sauce', SA, 225),

  // ── مستلزمات الكافيهات ──
  P('su-holder-2', 'هولدر عين 2', 'supplies', SU, 1.5),
  P('su-holder-4', 'هولدر عين 4', 'supplies', SU, 1.75),
  P('su-straw-black', 'شاليموه اسود مغلف', 'supplies', SU, 45),
  P('su-sugar-diet', 'سكر دايت', 'supplies', SU, 40),
  P('su-sugar-kilo', 'سكر باكيت كيلو', 'supplies', SU, 55),
  P('sy-briga-hot', 'هوت شوكليت بريقا', 'supplies', SU, 280),
  P('sy-mint-vertak', 'سيرب نعناع فيتراك', 'supplies', SU, 130, 'best'),
  P('sy-vanilla', 'سيرب فانيليا', 'supplies', SU, 270),
  P('sy-blueberry', 'سيرب بلوكوراسون', 'supplies', SU, 270, 'new'),
]

export const PRODUCTS = SEED_PRODUCTS

// اوزان قسم التوليفات: من 125 جرام بمضاعفات 125 حتى 5 كيلو
export const BLEND_125_WEIGHTS = Array.from({ length: 40 }, (_, i) => (i + 1) * 125)

// اوزان البن الصافي: من 50 جرام بخطوة 50
export const BLEND_WEIGHTS = [
  50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000,
  2000, 3000, 4000, 5000,
]

// اوزان القهوة سريعة الذوبان
export const WEIGHTS = [125, 250, 375, 500, 625, 750, 875, 1000, 2000, 3000, 4000, 5000]

// قائمة الوزن المناسبة للمنتج
export const gramsOptions = (p) =>
  p && p.cat === 'beans' ? BLEND_125_WEIGHTS : p && p.cat === 'pure' ? BLEND_WEIGHTS : WEIGHTS

// هل يظهر للمنتج اختيار سادة / محوج
export const canSpice = (p) =>
  !!p && !!p.spicedPerKg && p.cat !== 'instant' && p.cat !== 'french' && p.id !== 'beans-espresso'

export const SUGAR_OPTIONS = ['سادة', 'على الريحة', 'مظبوط', 'مانو', 'زيادة']

// تصحيح كتابة السكر في السلة والطلبات القديمة: «مانع» ← «مانو»
export const fixSugar = (s) => (typeof s === 'string' ? s.replace(/مانع/g, 'مانو') : s)

export const weightLabel = (g) =>
  g >= 1000 ? `${g % 1000 === 0 ? g / 1000 : (g / 1000).toFixed(3)} كيلو` : `${g} جرام`

export const unitPrice = (p, { spiced, grams, size } = {}) => {
  if (p.perKg) {
    const per = spiced && p.spicedPerKg ? p.spicedPerKg : p.perKg
    return Math.round(per * (grams || 1000)) / 1000
  }
  if (p.priceD) {
    return size === 'S' ? p.priceS : p.priceD
  }
  return p.price
}

export const startingPrice = (p) => {
  if (p.perKg) {
    if (p.cat === 'beans') return Math.round(p.perKg * 125) / 1000
    if (p.cat === 'pure') return Math.round(p.perKg * 50) / 1000
    return p.perKg / 8
  }
  if (p.priceD) return p.priceD
  return Number(p.price) || 0
}

export const autoDesc = (p) => {
  if (p.cat === 'beans')
    return `${p.name} — توليفة من تهامة، تحمص وتطحن حسب طلبك. السعر محسوب على سعر الكيلو (${p.perKg} ج.م) ويتغير تلقائيا حسب الوزن من 125 جرام بمضاعفات 125 جرام حتى 5 كيلو${
      p.spicedPerKg ? '، ومتوفرة سادة او محوج' : ''
    }.`
  if (p.cat === 'pure')
    return `${p.name} — مناشئ مختارة من تهامة. السعر محسوب على سعر الكيلو (${p.perKg} ج.م) ويتغير تلقائيا حسب الوزن من 50 جرام حتى 5 كيلو${
      p.spicedPerKg ? '، ومتوفرة سادة او محوج' : ''
    }.`
  if (p.cat === 'instant')
    return `${p.name} — قهوة سريعة الذوبان في كيس${p.bag ? ` ${p.bag}` : ''}. السعر محسوب على سعر الكيلو (${p.perKg} ج.م) ويتغير تلقائيا حسب الوزن.`
  if (p.cat === 'drinks' && p.singleSize)
    return `${p.name} — من قائمة مشروبات تهامة، يحضر طازجا في الفرع، وتختار كمية السكر عند اتمام الطلب.`
  if (p.cat === 'drinks')
    return `${p.name} — من قائمة مشروبات تهامة، يحضر طازجا في الفرع. الحجمان المتاحان D و S كما في قائمة المتجر، وتختار كمية السكر عند اتمام الطلب.`
  return `${p.name} — من ${p.group || 'منتجات تهامة'}. سعر الوحدة ${Number(p.price).toFixed(2).replace(/\.00$/, '')} ج.م.`
}

export const fmt = (n) => {
  const num = Number(n) || 0
  const s = Number.isInteger(num) ? String(num) : num.toFixed(2)
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

export const EGP = (n) => `${fmt(n)} ج.م`
