import { createContext, useContext, useMemo } from 'react'
import { useLive } from '../lib/useLive'
import { db } from '../lib/db'

const Ctx = createContext(null)

// One live subscription for the whole app so product cards can show a heart
// without each card opening its own query.
export function FavoritesProvider({ children }) {
  const { data: rows } = useLive('favorites')

  const value = useMemo(() => {
    const list = rows || []
    const ids = new Set(list.map((r) => r.productId))
    return {
      ids,
      rows: list,
      isFav: (id) => ids.has(id),
      async toggle(p) {
        if (!p?.id) return
        try {
          if (ids.has(p.id)) {
            for (const r of list.filter((x) => x.productId === p.id)) {
              await db.delete('favorites', r.id)
            }
          } else {
            await db.insert('favorites', { productId: p.id, name: p.name, image: p.image })
          }
        } catch {
          /* ignore */
        }
      },
    }
  }, [rows])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useFavorites = () => useContext(Ctx) || { isFav: () => false, toggle: async () => {}, ids: new Set(), rows: [] }
