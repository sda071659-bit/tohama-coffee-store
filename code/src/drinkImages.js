import { assetUrl } from './seed'

// صور مشروبات بن تهامة — مأخوذة من صورة المنيو الرسمية للمتجر (اكواب بن تهامة).
// كل مشروب يعرض كوبه من الصورة نفسها (قص على موضعه) فلا تُستخدم صورة واحدة لكل المشروبات.
export const DRINK_POSTER = assetUrl('/store-images/drink-poster.png')

// x و y: مركز الكوب كنسبة من عرض وارتفاع الصورة. h: ارتفاع المنطقة المقتصة كنسبة (يظل الكوب كاملا).
const TOP_ROW = 0.158
const BOTTOM_ROW = 0.573
const H = 0.3

// w: عرض الكوب نفسه كنسبة من عرض الصورة — ما خارجه (حواف الأكواب المجاورة) يُخفى.
// y0/y1: حدود الكوب رأسيا — ما تحتها (شريط الاسم والسعر) يُخفى.
const ROWS = {
  [TOP_ROW]: { w: 0.128, y0: 0.012, y1: 0.299 },
  [BOTTOM_ROW]: { w: 0.146, y0: 0.425, y1: 0.707 },
}
const cup = (x, y) => ({ x, y, h: H, ...ROWS[y] })

// القهوة الفرنسي بالنكهات (نوتيلا، بندق، كراميل، شيكولاتة...) كوب واحد في المنيو
const FRENCH = cup(0.223, TOP_ROW)

export const DRINK_CROPS = {
  'dr-turkish': cup(0.085, TOP_ROW),
  'dr-french': FRENCH,
  'dr-nutella': FRENCH,
  'dr-hazelnut': FRENCH,
  'dr-caramel': FRENCH,
  'dr-mocha-french': FRENCH,
  'dr-chocolate': FRENCH,
  'dr-espresso': cup(0.362, TOP_ROW),
  'dr-latte': cup(0.5, TOP_ROW),
  'dr-cappuccino': cup(0.638, TOP_ROW),
  'dr-macchiato': cup(0.777, TOP_ROW),
  'dr-flat-white': cup(0.915, TOP_ROW),
  'dr-mocha': cup(0.09, BOTTOM_ROW),
  'dr-nescafe': cup(0.254, BOTTOM_ROW),
  'dr-tea': cup(0.418, BOTTOM_ROW),
  'dr-karak': cup(0.582, BOTTOM_ROW),
  'dr-tea-milk': cup(0.746, BOTTOM_ROW),
  'dr-hot-chocolate': cup(0.91, BOTTOM_ROW),
}

// اكياس توليفات بن تهامة — من صورة الاكياس الرسمية، معاد ترتيبها على خلفية بيضاء نقية
// في شبكة 3×3 متساوية، وكل توليفة تعرض كيسها وحده (ما حوله أبيض بلا حواف أكياس مجاورة).
export const BLEND_SHEET = assetUrl('/store-images/blend-sheet.webp')

const bag = (col, row) => {
  const x = (col + 0.5) / 3
  const y = (row + 0.5) / 3
  return { src: BLEND_SHEET, x, y, h: 0.36, w: 0.32, y0: row / 3 + 0.004, y1: (row + 1) / 3 - 0.004 }
}

export const BLEND_CROPS = {
  'beans-fateh': bag(0, 0),
  'beans-wasat': bag(1, 0),
  'beans-ghamek': bag(2, 0),
  'beans-makhsoos': bag(0, 1),
  'beans-excite': bag(1, 1),
  'beans-everest': bag(2, 1),
  'beans-amazon': bag(0, 2),
  'beans-global': bag(1, 2),
  'beans-espresso': bag(2, 2),
}

// الادوات النحاسية — من صورة المنتجات الرسمية (خلفية بيضاء).
// كل اداة تعرض منطقتها وحدها: بلا حواف الادوات المجاورة، وبلا شرائط الاسم الذهبية تحتها.
export const COPPER_SHEET = assetUrl('/store-images/copper-sheet.png')

export const BARISTA_SHEET = assetUrl('/store-images/barista-sheet.png')

// سبرتايه نحاس مقاس 3 ومقاس 4 والسبرتايه النحاس الملكي — من صورتهم الرسمية (خلفية بيضاء)،
// كل سبرتايه وحدها بلا حواف المجاورة وبلا شريط الاسم والسعر تحتها.
export const SPIRIT_SHEET = assetUrl('/store-images/spirit-sheet.png')

// سبرتايه نحاس مقاس 2 والسبرتايه الملكي 1 مخرج و2 مخرج — من صورتهم الرسمية (خلفية بيضاء)،
// كل منتج وحده بلا حواف المجاور وبلا شريط الاسم تحته.
export const ROYAL_SHEET = assetUrl('/store-images/royal-sheet.png')

const tool = (x, y, w, h, y0, y1) => ({ src: COPPER_SHEET, x, y, w, h, y0, y1 })

// صور كل الادوات النحاسية تُعرض بحواف متلاشية في خلفية البطاقة البيضاء:
// لا اطار للصورة ولا حدود ظاهرة، وما يقرب من حد المنطقة يذوب في الأبيض.
const COPPER_FEATHER = 0.09
const withFeather = (crops) =>
  Object.fromEntries(
    Object.entries(crops).map(([k, v]) => [k, { ...v, feather: v.feather ?? COPPER_FEATHER }])
  )

// الكنكات — من صورتهم الرسمية (خلفية بيضاء): ثلاث كنكات تقيلة منقوشة فوق
// واثنتان عاديتان تحت. كل كنكة تعرض جسمها ومقبضها وحدهما: بلا حواف الكنكة
// المجاورة وبلا شريط الاسم والسعر الذي تحتها.
export const KANAKA_SHEET = assetUrl('/store-images/kanaka-sheet.png')

const kanaka = (x, y, y0, y1) => ({ src: KANAKA_SHEET, x, y, w: 0.373, h: 0.56, y0, y1 })

// الصفوف داخل الصورة (الكنكات)
const KAN_TOP = { y: 0.16, y0: 0.005, y1: 0.315 }
const KAN_BOTTOM = { y: 0.625, y0: 0.48, y1: 0.775 }

// صفان علويان من الادوات (الكانكة والسبرتايه) بنفس المقاس
const R1Y = 0.198
const R1 = { y0: 0.085, y1: 0.305 }
const R2Y = 0.53
const R2 = { y0: 0.415, y1: 0.638 }

const tool1 = (x, w = 0.17) => tool(x, R1Y, w, 0.3, R1.y0, R1.y1)
const tool2 = (x, w = 0.17) => tool(x, R2Y, w, 0.3, R2.y0, R2.y1)

const COPPER_CROPS_RAW = {
  'cu-serv-2': { src: ROYAL_SHEET, x: 0.195, y: 0.545, w: 0.38, h: 0.45, y0: 0.345, y1: 0.745 },
  // الكنكات (كنكة نحاس تقيل منقوش، مقاس 2، مقاس 3، وكنك نحاس عادي مقاس 2 و 3)
  'cu-cezve': kanaka(0.19, KAN_TOP.y, KAN_TOP.y0, KAN_TOP.y1),
  'cu-cezve-2': kanaka(0.527, KAN_TOP.y, KAN_TOP.y0, KAN_TOP.y1),
  'cu-cezve-3': kanaka(0.855, KAN_TOP.y, KAN_TOP.y0, KAN_TOP.y1),
  'cu-canak-2': kanaka(0.275, KAN_BOTTOM.y, KAN_BOTTOM.y0, KAN_BOTTOM.y1),
  'cu-canak-3': kanaka(0.775, KAN_BOTTOM.y, KAN_BOTTOM.y0, KAN_BOTTOM.y1),
  // الصف الثاني
  'cu-serv-3': { src: SPIRIT_SHEET, x: 0.148, y: 0.425, w: 0.29, h: 0.62, y0: 0.14, y1: 0.705 },
  'cu-serv-4': { src: SPIRIT_SHEET, x: 0.457, y: 0.39, w: 0.3, h: 0.68, y0: 0.075, y1: 0.705 },
  'cu-serv-royal-plain': { src: ROYAL_SHEET, x: 0.532, y: 0.476, w: 0.288, h: 0.6, y0: 0.195, y1: 0.755 },
  'cu-serv-royal-2': { src: ROYAL_SHEET, x: 0.842, y: 0.43, w: 0.308, h: 0.7, y0: 0.095, y1: 0.76 },
  'cu-set': tool2(0.911, 0.19),
  // الصف الثالث
  'cu-cup-glass': tool(0.085, 0.787, 0.155, 0.32, 0.7, 0.872),
  'cu-sugar-bowl': tool(0.27, 0.777, 0.185, 0.33, 0.68, 0.875),
  'cu-tray-gold-mid': tool(0.4655, 0.777, 0.215, 0.355, 0.715, 0.845),
  'cu-tray-gold-lg': tool(0.6914, 0.777, 0.245, 0.38, 0.715, 0.845),
  // البيتشر 550 مللي وتامب كبسولات نسبرسو — من صورتهم الرسمية (خلفية بيضاء)،
  // كل منتج وحده بلا حواف المنتج المجاور وبلا شريط الاسم تحته.
  'br-pitcher': { src: BARISTA_SHEET, x: 0.286, y: 0.385, w: 0.5, h: 0.76, y0: 0.025, y1: 0.75 },
  'ba-nespresso': { src: BARISTA_SHEET, x: 0.8, y: 0.405, w: 0.4, h: 0.7, y0: 0.07, y1: 0.745 },
}

// الادوات النحاسية (السبورتايهات والكنكات والصواني والسكرية) بلا حواف ظاهرة.
// البيتشر والتامب (قسم الادوات المختصة) يبقيان كما هما.
export const COPPER_CROPS = {
  ...withFeather(
    Object.fromEntries(
      Object.entries(COPPER_CROPS_RAW).filter(([k]) => !k.startsWith('br-') && !k.startsWith('ba-'))
    )
  ),
  ...Object.fromEntries(
    Object.entries(COPPER_CROPS_RAW).filter(([k]) => k.startsWith('br-') || k.startsWith('ba-'))
  ),
}

// الصوصات البيوريه — من صورة زجاجات الصوص الرسمية (خلفية بيضاء).
// كل صوص يعرض زجاجته وفاكهتها وحدها: بلا حواف الزجاجات المجاورة وبلا شريط الاسم تحتها.
export const SAUCE_SHEET = assetUrl('/store-images/sauce-sheet.png')

const sauceTop = (x) => ({ src: SAUCE_SHEET, x, y: 0.21, w: 0.2, h: 0.42, y0: 0.006, y1: 0.408 })
const sauceBottom = (x) => ({ src: SAUCE_SHEET, x, y: 0.69, w: 0.17, h: 0.42, y0: 0.494, y1: 0.884 })

export const SAUCE_CROPS = {
  // الصف الاول
  'sa-pineapple': sauceTop(0.12),
  'sa-blueberry': sauceTop(0.36),
  'sa-watermelon': sauceTop(0.6),
  'sa-peach': sauceTop(0.84),
  // الصف الثاني
  'sa-mango': sauceBottom(0.082),
  'sa-strawberry': sauceBottom(0.278),
  'sa-chocolate': sauceBottom(0.472),
  'sa-kiwi': sauceBottom(0.676),
  'sa-passionfruit': sauceBottom(0.886),
}

// الشيكولاتة السبريد والكراميل — من صورتهم الرسمية (خلفية بيضاء).
// كل منتج يعرض قطعه وحده: بلا حواف المنتج المجاور وبلا شريط الاسم تحته.
export const SPREAD_SHEET = assetUrl('/store-images/spread-sheet.png')

export const SPREAD_CROPS = {
  // دلو شيكولاتة بيضاء سبريد سما
  'sa-sama-white': { src: SPREAD_SHEET, x: 0.2025, y: 0.49, w: 0.345, h: 0.62, y0: 0.18, y1: 0.80 },
  // دلو شيكولاتة سبريد سما (سوداء)
  'sa-sama-spread': { src: SPREAD_SHEET, x: 0.545, y: 0.49, w: 0.335, h: 0.62, y0: 0.18, y1: 0.80 },
  // زجاجة صوص بيوريه بالكراميل
  'sa-caramel': { src: SPREAD_SHEET, x: 0.875, y: 0.4, w: 0.2, h: 0.78, y0: 0.01, y1: 0.79 },
}

// البن الصافي (اثيوبي، هندي، برازيلي، كولمبي) — من صورة الاكياس الرسمية (خلفية بيضاء).
// كل منشأ يعرض كيسه وحده: بلا حواف الاكياس المجاورة وبلا شريط الاسم تحته.
export const PURE_SHEET = assetUrl('/store-images/pure-sheet.png')

const pureBag = (x) => ({ src: PURE_SHEET, x, y: 0.44, w: 0.232, h: 0.78, y0: 0.085, y1: 0.795 })

export const PURE_CROPS = {
  'beans-habashi': pureBag(0.137),
  'beans-hindi': pureBag(0.381),
  'beans-brazilian': pureBag(0.625),
  'beans-colombian': pureBag(0.869),
}

export const drinkCropById = (id) => {
  const k = String(id || '')
  return (
    DRINK_CROPS[k] ||
    BLEND_CROPS[k] ||
    COPPER_CROPS[k] ||
    SAUCE_CROPS[k] ||
    SPREAD_CROPS[k] ||
    PURE_CROPS[k] ||
    null
  )
}

// تُطبَّق على منتجات المشروبات فقط، ولا تُستخدم لو وضع المتجر صورة خاصة بالمنتج.
export const drinkCrop = (p) => {
  if (!p) return null
  if (p.cat === 'drinks') return DRINK_CROPS[String(p.id || '')] || null
  if (p.cat === 'beans') return BLEND_CROPS[String(p.id || '')] || null
  if (p.cat === 'copper' || p.cat === 'specialty') return COPPER_CROPS[String(p.id || '')] || null
  if (p.cat === 'pure') return PURE_CROPS[String(p.id || '')] || null
  if (p.cat === 'sauce') return SAUCE_CROPS[String(p.id || '')] || SPREAD_CROPS[String(p.id || '')] || null
  return null
}
