import { supabase, hasSupabaseConfig } from './supabaseClient'
import { showAuthModal } from './auth-modal'

const listeners = new Set()
let currentUser = null
let currentIsAdmin = false
let initialized = false
let initPromise = null

function mapUser(u, isAdmin = false) {
  if (!u) return null
  return {
    id: u.id,
    email: u.email || '',
    displayName: u.user_metadata?.display_name || u.user_metadata?.full_name || u.email?.split('@')[0] || 'عميل بن تهامة',
    avatarUrl: u.user_metadata?.avatar_url || null,
    isAdmin: !!isAdmin,
  }
}

async function checkIsAdmin(user) {
  if (!supabase || !user) return false
  try {
    const { data, error } = await supabase
      .from('store_admins')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()
    if (error) return false
    return !!data
  } catch {
    return false
  }
}

function notify() {
  for (const fn of listeners) {
    try {
      fn(currentUser)
    } catch (err) {
      console.error('[auth] Listener error:', err)
    }
  }
}

async function syncSession(session) {
  const rawUser = session?.user || null
  if (!rawUser) {
    currentUser = null
    currentIsAdmin = false
    notify()
    return null
  }
  currentIsAdmin = await checkIsAdmin(rawUser)
  currentUser = mapUser(rawUser, currentIsAdmin)
  notify()
  return currentUser
}

export function initAuth() {
  if (initPromise) return initPromise
  if (!hasSupabaseConfig() || !supabase) {
    initialized = true
    return Promise.resolve(null)
  }
  initPromise = (async () => {
    try {
      const { data } = await supabase.auth.getSession()
      await syncSession(data?.session || null)
    } catch {
      currentUser = null
      currentIsAdmin = false
    } finally {
      initialized = true
      notify()
    }
    supabase.auth.onAuthStateChange((_event, session) => {
      void syncSession(session)
    })
    return currentUser
  })()
  return initPromise
}

void initAuth()

export const auth = {
  isReady() {
    return initialized
  },

  async ensureReady() {
    await initAuth()
    return currentUser
  },

  async signIn() {
    const res = await showAuthModal()
    if (res?.user) {
      await syncSession({ user: res.user })
      return currentUser
    }
    return null
  },

  async signInWithPassword(email, password) {
    if (!supabase) {
      throw new Error('لم يتم ربط Supabase بعد — أضف إعدادات الاتصال أولاً.')
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email || '').trim(),
      password: String(password || ''),
    })
    if (error) throw error
    const mapped = await syncSession(data.session || { user: data.user })
    return mapped
  },

  async signUp(email, password, displayName = '') {
    if (!supabase) {
      throw new Error('لم يتم ربط Supabase بعد — أضف إعدادات الاتصال أولاً.')
    }
    const { data, error } = await supabase.auth.signUp({
      email: String(email || '').trim(),
      password: String(password || ''),
      options: {
        data: { display_name: String(displayName || '').trim() || undefined },
      },
    })
    if (error) throw error
    if (data.session) {
      await syncSession(data.session)
    }
    return data
  },

  async signOut() {
    currentUser = null
    currentIsAdmin = false
    notify()
    if (supabase) {
      try {
        await supabase.auth.signOut()
      } catch {
        /* ignore */
      }
    }
  },

  getCurrentUser() {
    return currentUser
  },

  isAuthenticated() {
    return currentUser !== null
  },

  isAppOwner() {
    return !!currentUser && currentIsAdmin
  },

  onAuthChange(callback) {
    listeners.add(callback)
    if (initialized) {
      try {
        callback(currentUser)
      } catch (err) {
        console.error('[auth] onAuthChange callback error:', err)
      }
    } else {
      void initAuth().then(() => {
        if (listeners.has(callback)) {
          try {
            callback(currentUser)
          } catch (err) {
            console.error('[auth] onAuthChange callback error:', err)
          }
        }
      })
    }
    return () => listeners.delete(callback)
  },
}
