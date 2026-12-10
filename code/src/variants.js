import { weightLabel, canSpice, fixSugar, SINGLE_SIZE_DRINKS } from './seed'

const isSingle = (p) => !!p && (p.singleSize || SINGLE_SIZE_DRINKS.includes(String(p.id || '')))

// Builds a cart line from a product + chosen options.
export function cartLine(
  p,
  { grams = 1000, spiced = false, size = 'D', qty = 1, sugar = null, unitPrice } = {},
) {
  let variant = ''
  let price = unitPrice

  if (p.perKg) {
    const per = canSpice(p) && spiced && p.spicedPerKg ? p.spicedPerKg : p.perKg
    price = Math.round(per * grams) / 1000
    variant = `${canSpice(p) ? `${spiced ? 'محوج' : 'سادة'} · ` : ''}${weightLabel(grams)}`
  } else if (p.priceD) {
    if (isSingle(p)) size = 'D'
    price = size === 'S' ? p.priceS : p.priceD
    variant = isSingle(p) ? '' : `الحجم ${size}`
  } else {
    price = p.price
    variant = ''
  }

  return {
    key: `${p.id}|${p.perKg ? `kg-${grams}-${spiced && canSpice(p) ? 'sp' : 'pl'}` : p.priceD ? `size-${size}` : 'std'}`,
    id: p.id,
    name: p.name,
    image: p.image,
    variant,
    grams: p.perKg ? grams : null,
    spiced: p.perKg && canSpice(p) ? !!spiced : null,
    size: p.priceD ? size : null,
    sugar: p.priceD ? sugar || null : null,
    crop: p.crop || null,
    kind: p.perKg ? 'kg' : p.priceD ? 'cup' : 'piece',
    unitPrice: Number(price) || 0,
    qty: Math.max(1, Number(qty) || 1),
  }
}

export const lineVariant = (line) => {
  const parts = []
  if (line.variant) parts.push(line.variant)
  if (line.sugar) parts.push(`سكر ${fixSugar(line.sugar)}`)
  return parts.join(' · ')
}

export const shortPrice = (p, EGP) => {
  if (p.perKg) return `سعر الكيلو ${EGP(p.perKg)}`
  if (p.priceD) return p.priceS && !isSingle(p) ? `${EGP(p.priceD)} / ${EGP(p.priceS)}` : EGP(p.priceD)
  return EGP(p.price)
}

export const unitWord = (p) => (p.perKg ? 'كيلو' : p.priceD ? 'كوب' : 'قطعة')
