import { useLiveShared } from '../lib/useLive'
import {
  PRODUCTS,
  CATEGORIES,
  RETIRED_CATEGORIES,
  RETIRED_GROUPS,
  deH,
  fixSpelling,
  fixName,
  PRICE_FIXES,
  renameGroupName,
  sortBlends,
  SPECIALTY_CATEGORY,
  SPECIALTY_GROUP,
  MOVED_TO_SPECIALTY,
  HIDDEN_PRODUCTS,
  SINGLE_SIZE_DRINKS,
} from '../seed'
import { drinkCrop } from '../drinkImages'

// الاقسام المحذوفة نهائياً: لا تظهر في الشريط ولا في القوايم ولا تُعرض منتجاتها.
const RETIRED = new Set(RETIRED_CATEGORIES)

// المجموعات المحذوفة (التوليفات الفرنساويه): لا تُعرض في المتجر ولا في البحث.
const RETIRED_GROUP_SET = new Set((RETIRED_GROUPS || []).map((g) => deH(String(g))))

export const isRetiredCategory = (id) => RETIRED.has(String(id || ''))

export const isRetiredGroup = (g) => RETIRED_GROUP_SET.has(deH(String(g || '')))

// منتجات مسحوبة من عرض المتجر (محفوظة في قاعدة البيانات ولم تُحذف)
const HIDDEN = new Set((HIDDEN_PRODUCTS || []).map((id) => String(id)))
export const isHiddenProduct = (p) => !p || HIDDEN.has(String(p.id || ''))

// اسم المنتج داخل «البن الصافي» يُعرض بمنشأه: «البن البرازيلي»، «البن الاثيوبي»...
// واذا عدّل صاحب المتجر الاسم من لوحة التحكم إلى اسم مخصص مختلف يُحترم كما هو.
const pureName = (p) => {
  if (p.cat !== 'pure' || !p.origin) return p.name
  const origin = fixSpelling(deH(String(p.origin))).replace(/^ال/, '')
  if (!origin) return p.name
  const wanted = `البن ال${origin}`
  const raw = String(p.name || '').trim()
  return !raw || /^توليفة/.test(raw) ? wanted : p.name
}

const normProduct = (p) => {
  const out = {
    ...p,
    name: fixName(p.id, p.name),
    group: renameGroupName(p.group),
    desc: fixSpelling(p.desc),
    origin: fixSpelling(p.origin),
    bag: deH(p.bag),
  }
  // البيتشر وتامب النسبرسو انتقلا من الادوات النحاسية الى «الأدوات المختصة»
  if (MOVED_TO_SPECIALTY.includes(String(out.id)) && out.cat === 'copper') {
    out.cat = SPECIALTY_CATEGORY.id
    out.group = SPECIALTY_GROUP
  }
  out.name = fixSpelling(pureName(out))
  // تصحيح سعر محفوظ بالسعر القديم
  const pf = PRICE_FIXES[String(out.id || '')]
  if (pf && Number(out.price) === Number(pf.from)) out.price = pf.price
  // مشروبات بحجم واحد (الكابتشينو): بلا سنجل / دبل، بنفس السعر
  if (SINGLE_SIZE_DRINKS.includes(String(out.id || '')) && out.priceD) {
    out.priceS = null
    out.singleSize = true
  }
  // كوب المشروب من صورة منيو بن تهامة يظهر لو لم يضع المتجر صورة خاصة بالمنتج
  if (!out.image) out.crop = drinkCrop(out)
  return out
}

const normCategory = (c) => ({
  ...c,
  name: renameGroupName(c.name),
  // اوزان التوليفات تبدأ من 125 جرام
  blurb:
    c.id === 'beans' && typeof c.blurb === 'string'
      ? fixSpelling(c.blurb).replace('من 50 جرام', 'من 125 جرام')
      : fixSpelling(c.blurb),
  origin: deH(c.origin),
})

// Live catalog. If the database has no products yet (fresh copy), the built-in
// seed catalog is shown so the store is never empty.
export function useCatalog() {
  const { data: productRows, loading } = useLiveShared('products')
  const { data: categoryRows } = useLiveShared('categories')

  const allProducts = ((productRows && productRows.length ? productRows : PRODUCTS) || []).map(normProduct)
  // المتجر: بدون المنتجات المخفية وبدون منتجات الاقسام والمجموعات المحذوفة
  // التوليفات بترتيبها الثابت: فاتح، وسط، غامق، مخصوص، اكسبشن، جلوبال، اسبرسو
  const products = sortBlends(
    allProducts.filter(
      (p) =>
        p &&
        p.visible !== false &&
        !isHiddenProduct(p) &&
        !isRetiredCategory(p.cat) &&
        !isRetiredGroup(p.group),
    ),
  )
  const baseCats = (categoryRows && categoryRows.length ? categoryRows : CATEGORIES) || []
  // قسم «الأدوات المختصة» يظهر دايماً حتى لو لم يُضف بعد لقاعدة البيانات
  const withSpecialty = baseCats.some((c) => c && c.id === SPECIALTY_CATEGORY.id)
    ? baseCats
    : [...baseCats, SPECIALTY_CATEGORY]
  // كل الأقسام الرئيسية (بما فيها المخفية لتظهر في لوحة التحكم)
  const allCategories = withSpecialty
    .filter((c) => c && !isRetiredCategory(c.id) && !c.parent)
    .slice()
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
    .map(normCategory)
  // الاقسام الظاهرة في واجهة المتجر فقط
  const categories = allCategories.filter((c) => c.visible !== false)
  const hiddenCategoryIds = new Set(allCategories.filter((c) => c.visible === false).map((c) => c.id))
  const visibleProducts = products.filter((p) => !hiddenCategoryIds.has(p.cat))

  return { products: visibleProducts, allProducts, categories, allCategories, loading }
}

// منتجات القسم
export const productsOfCategory = (products, category) => {
  if (!category) return []
  return products.filter((p) => p.cat === category.id)
}

export const byCategory = (products, catId) => products.filter((p) => p.cat === catId)

export const searchProducts = (products, q) => {
  // البحث يتجاهل الهمزات: «إسبريسو» تجد «اسبرسو»
  const term = deH((q || '').trim()).toLowerCase()
  if (!term) return []
  return products.filter((p) => {
    const hay = `${p.name || ''} ${p.group || ''} ${p.origin || ''} ${p.desc || ''} ${p.badge || ''}`.toLowerCase()
    return hay.includes(term)
  })
}
