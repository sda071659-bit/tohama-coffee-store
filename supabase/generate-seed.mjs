import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const categories = JSON.parse(fs.readFileSync(path.join(root, 'data', 'categories.json'), 'utf8'))
const products = JSON.parse(fs.readFileSync(path.join(root, 'data', 'products.json'), 'utf8'))

const sqlVal = (v) => {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'null'
  return `'${String(v).replace(/'/g, "''")}'`
}

const lines = [
  '-- ============================================================================',
  '-- بن تهامة – TOHAMA COFFEE — Initial Lossless Seed Data',
  `-- Generated from data/categories.json (${categories.length} records) and data/products.json (${products.length} records)`,
  '-- Uses ON CONFLICT (id) DO NOTHING — never overwrites or deletes existing rows.',
  '-- ============================================================================',
  '',
  '-- 1. الأقسام (14 قسماً كما هي)',
]

for (const row of categories) {
  const d = row.data || {}
  const id = d.id || row.id
  lines.push(
    `insert into public.categories (id, name, blurb, sort_order, origin, parent, visible, created_at, updated_at) values (${sqlVal(id)}, ${sqlVal(d.name || '')}, ${sqlVal(d.blurb || '')}, ${sqlVal(Number(d.order) || 0)}, ${sqlVal(d.origin ?? null)}, ${sqlVal(d.parent ?? null)}, true, ${sqlVal(row.createdAt || new Date().toISOString())}, ${sqlVal(row.updatedAt || new Date().toISOString())}) on conflict (id) do nothing;`,
  )
}

lines.push('', '-- 2. المنتجات (93 منتجاً بأسعارها وبياناتها الكاملة)')

for (const row of products) {
  const d = row.data || {}
  const id = d.id || row.id
  lines.push(
    `insert into public.products (id, name, cat, group_name, origin, unit, per_kg, spiced_per_kg, price_d, price_s, price, bag, image, fit, badge, description, visible, created_at, updated_at) values (${sqlVal(id)}, ${sqlVal(d.name || '')}, ${sqlVal(d.cat || '')}, ${sqlVal(d.group || '')}, ${sqlVal(d.origin ?? null)}, ${sqlVal(d.unit || 'piece')}, ${sqlVal(d.perKg ?? null)}, ${sqlVal(d.spicedPerKg ?? null)}, ${sqlVal(d.priceD ?? null)}, ${sqlVal(d.priceS ?? null)}, ${sqlVal(d.price ?? null)}, ${sqlVal(d.bag ?? null)}, ${sqlVal(d.image || '')}, ${sqlVal(d.fit ?? null)}, ${sqlVal(d.badge ?? null)}, ${sqlVal(d.desc ?? null)}, ${sqlVal(d.visible !== false)}, ${sqlVal(row.createdAt || new Date().toISOString())}, ${sqlVal(row.updatedAt || new Date().toISOString())}) on conflict (id) do nothing;`,
  )
}

lines.push(
  '',
  '-- 3. البانر الرئيسي الافتراضي (يعمل بصورة محلية بديلة عن Whacka)',
  `insert into public.banners (id, title, subtitle, image, cta) values ('home', 'بن تهامة — اسم لها تاريخ', 'منذ 1999 نحمّص ونطحن التوليفة طازجة باسعار الجملة، مع ادوات تحضير ومشروبات لكل عشاق القهوة.', '/store-images/hero-banner.webp', 'تسوّق التوليفات الان') on conflict (id) do nothing;`,
  '',
  '-- 4. الإعدادات الافتراضية للعربون (معطّل افتراضياً حتى يفعّله صاحب المتجر)',
  `insert into public.store_settings (id, data) values ('checkout', '{"depositThreshold": 150, "depositType": "percent", "depositValue": 0}'::jsonb) on conflict (id) do nothing;`,
  `insert into public.store_settings (id, data) values ('instapay', '{"address": "", "phone": "", "holder": "", "link": ""}'::jsonb) on conflict (id) do nothing;`,
  '',
)

fs.writeFileSync(path.join(root, 'supabase', 'seed.sql'), lines.join('\n'), 'utf8')
console.log(`Generated supabase/seed.sql with ${categories.length} categories and ${products.length} products.`)
