import { useCallback, useEffect, useRef, useState } from 'react'
import { db } from './db'
import { auth } from './auth'

function createLiveHook(selectFn, subscribeFn) {
  return function useLiveData(collection, opts = {}) {
    const { filters, order } = opts
    const filtersKey = JSON.stringify(filters || {})
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [authTick, setAuthTick] = useState(0)

    const paramsRef = useRef({ collection, filters, order })
    paramsRef.current = { collection, filters, order }

    useEffect(() => auth.onAuthChange(() => setAuthTick((t) => t + 1)), [])

    const fetchNow = useCallback(async () => {
      const p = paramsRef.current
      try {
        const rows = await selectFn(p.collection, p.filters || {}, { order: p.order })
        setData(Array.isArray(rows) ? rows : [])
        setError(null)
      } catch (e) {
        setError(e)
      } finally {
        setLoading(false)
      }
    }, [])

    useEffect(() => {
      let alive = true
      setLoading(true)

      const run = async () => {
        const p = paramsRef.current
        try {
          const rows = await selectFn(p.collection, p.filters || {}, { order: p.order })
          if (alive) {
            setData(Array.isArray(rows) ? rows : [])
            setError(null)
          }
        } catch (e) {
          if (alive) setError(e)
        } finally {
          if (alive) setLoading(false)
        }
      }

      void run()

      let timer = null
      const schedule = () => {
        if (!alive) return
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
          timer = null
          if (alive) void run()
        }, 180)
      }

      const unsub = subscribeFn(collection, schedule)
      const onVisible = () => {
        if (document.visibilityState === 'visible') schedule()
      }
      document.addEventListener('visibilitychange', onVisible)
      window.addEventListener('online', schedule)

      return () => {
        alive = false
        if (timer) clearTimeout(timer)
        document.removeEventListener('visibilitychange', onVisible)
        window.removeEventListener('online', schedule)
        if (typeof unsub === 'function') unsub()
      }
    }, [collection, filtersKey, order, authTick])

    return { data, loading, error, refetch: fetchNow }
  }
}

export const useLiveShared = createLiveHook(
  (c, f, o) => db.selectShared(c, f, o),
  (c, cb) => db.subscribeShared(c, cb),
)

export const useLive = createLiveHook(
  (c, f, o) => db.select(c, f, o),
  (c, cb) => db.subscribe(c, cb),
)
