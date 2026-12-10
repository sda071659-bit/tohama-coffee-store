import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '')
const SUPABASE_ANON_KEY = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

// Ensure we never treat the retiring Whacka endpoint as a standalone Supabase backend
const isWhackaUrl = /whacka\.app/i.test(SUPABASE_URL)

export const hasSupabaseConfig = () =>
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && !isWhackaUrl)

export const supabase = hasSupabaseConfig()
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'tohama-supabase-auth',
      },
    })
  : null

const DEVICE_KEY = 'tohama-device-id-v1'

export function getDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY)
    if (!id || id.length < 16) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 10)}`
      localStorage.setItem(DEVICE_KEY, id)
    }
    return id
  } catch {
    return 'anonymous-device-fallback'
  }
}
