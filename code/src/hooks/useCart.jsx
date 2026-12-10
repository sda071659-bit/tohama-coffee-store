import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { fixName, fixSugar, HIDDEN_PRODUCTS, SINGLE_SIZE_DRINKS } from '../seed'

const HIDDEN = new Set(HIDDEN_PRODUCTS)

// تصحيح سطر محفوظ في السلة: الاسم، السكر (مانو)، والكابتشينو بلا حجم
const fixLine = (i) => {
  const out = { ...i, name: fixName(i.id, i.name), sugar: fixSugar(i.sugar) || null }
  if (SINGLE_SIZE_DRINKS.includes(String(i.id || '')) && i.kind === 'cup') {
    out.variant = ''
    out.size = 'D'
  }
  return out
}

const KEY = 'tohama-cart-v1'
const CartCtx = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]')
      return Array.isArray(raw) ? raw.filter((i) => i && !HIDDEN.has(String(i.id))).map(fixLine) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      /* ignore quota errors */
    }
  }, [items])

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + (Number(i.qty) || 0), 0)
    const subtotal = items.reduce((s, i) => s + (Number(i.unitPrice) || 0) * (Number(i.qty) || 0), 0)
    return {
      items,
      count,
      subtotal,
      add(item) {
        // منتج محذوف من المتجر لا يُضاف للسلة
        if (!item || HIDDEN.has(String(item.id))) return
        setItems((prev) => {
          const i = prev.findIndex((x) => x.key === item.key)
          if (i >= 0) {
            const copy = [...prev]
            copy[i] = { ...copy[i], qty: Number(copy[i].qty) + Number(item.qty) }
            return copy
          }
          return [...prev, { ...item, qty: Number(item.qty) || 1 }]
        })
      },
      setQty(key, qty) {
        setItems((prev) =>
          prev
            .map((i) => (i.key === key ? { ...i, qty: Math.max(0, Number(qty) || 0) } : i))
            .filter((i) => i.qty > 0),
        )
      },
      setSugar(key, sugar) {
        setItems((prev) => prev.map((i) => (i.key === key ? { ...i, sugar: sugar || null } : i)))
      },
      remove(key) {
        setItems((prev) => prev.filter((i) => i.key !== key))
      },
      clear() {
        setItems([])
      },
    }
  }, [items])

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>
}

export const useCart = () => {
  const ctx = useContext(CartCtx)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
