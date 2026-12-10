import { supabase, hasSupabaseConfig, getDeviceId } from './supabaseClient'

const FAV_KEY = 'tohama-favorites-v1'
const LOCAL_ORDERS_KEY = 'tohama-local-orders-v1'

const toNumOrNull = (v) => (v === null || v === undefined || v === '' ? null : Number(v))

const mapCategoryFromDb = (r) => ({
  id: r.id,
  name: r.name,
  blurb: r.blurb || '',
  order: Number(r.sort_order) || 0,
  origin: r.origin || undefined,
  parent: r.parent || undefined,
  visible: r.visible !== false,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const mapCategoryToDb = (d, id) => {
  const out = {}
  if (id !== undefined) out.id = id
  if ('name' in d) out.name = String(d.name || '').trim()
  if ('blurb' in d) out.blurb = String(d.blurb || '')
  if ('order' in d) out.sort_order = Number(d.order) || 0
  if ('origin' in d) out.origin = d.origin || null
  if ('parent' in d) out.parent = d.parent || null
  if ('visible' in d) out.visible = d.visible !== false
  return out
}

const mapProductFromDb = (r) => ({
  id: r.id,
  name: r.name,
  cat: r.cat,
  group: r.group_name || '',
  origin: r.origin || undefined,
  unit: r.unit || 'piece',
  perKg: toNumOrNull(r.per_kg),
  spicedPerKg: toNumOrNull(r.spiced_per_kg),
  priceD: toNumOrNull(r.price_d),
  priceS: toNumOrNull(r.price_s),
  price: toNumOrNull(r.price),
  bag: r.bag || undefined,
  image: r.image || '',
  fit: r.fit || null,
  badge: r.badge || null,
  desc: r.description || '',
  visible: r.visible !== false,
  sortOrder: r.sort_order || 0,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const mapProductToDb = (d, id) => {
  const out = {}
  if (id !== undefined) out.id = id
  if ('name' in d) out.name = String(d.name || '').trim()
  if ('cat' in d) out.cat = d.cat
  if ('group' in d) out.group_name = String(d.group || '')
  if ('origin' in d) out.origin = d.origin || null
  if ('unit' in d) out.unit = d.unit || 'piece'
  if ('perKg' in d) out.per_kg = toNumOrNull(d.perKg)
  if ('spicedPerKg' in d) out.spiced_per_kg = toNumOrNull(d.spicedPerKg)
  if ('priceD' in d) out.price_d = toNumOrNull(d.priceD)
  if ('priceS' in d) out.price_s = toNumOrNull(d.priceS)
  if ('price' in d) out.price = toNumOrNull(d.price)
  if ('bag' in d) out.bag = d.bag || null
  if ('image' in d) out.image = String(d.image || '').trim()
  if ('fit' in d) out.fit = d.fit || null
  if ('badge' in d) out.badge = d.badge || null
  if ('desc' in d) out.description = d.desc || null
  if ('visible' in d) out.visible = d.visible !== false
  if ('sortOrder' in d) out.sort_order = Number(d.sortOrder) || 0
  return out
}

const mapOrderFromDb = (r) => ({
  id: r.id,
  orderNo: r.order_no,
  userId: r.user_id,
  deviceId: r.device_id,
  account: r.account_email,
  customerName: r.customer_name,
  phone: r.phone,
  gov: r.gov,
  city: r.city,
  address: r.address,
  notes: r.notes,
  items: Array.isArray(r.items) ? r.items : [],
  total: Number(r.total) || 0,
  count: Number(r.count) || 0,
  status: r.status || 'جديد',
  paymentMethod: r.payment_method || 'cod',
  paymentStatus: r.payment_status,
  transferRef: r.transfer_ref,
  depositDue: Number(r.deposit_due) || 0,
  remainingDue: Number(r.remaining_due) || 0,
  depositStatus: r.deposit_status,
  depositRef: r.deposit_ref,
  rejectReason: r.reject_reason,
  depositRejectReason: r.deposit_reject_reason,
  verifiedAt: r.verified_at,
  verifiedBy: r.verified_by,
  placedAt: r.placed_at || r.created_at,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const mapOrderToDb = (d, userId) => {
  const out = {}
  if ('orderNo' in d) out.order_no = d.orderNo
  if (userId !== undefined) out.user_id = userId
  if ('deviceId' in d) out.device_id = d.deviceId
  if ('account' in d) out.account_email = d.account
  if ('customerName' in d) out.customer_name = d.customerName
  if ('phone' in d) out.phone = d.phone
  if ('gov' in d) out.gov = d.gov
  if ('city' in d) out.city = d.city
  if ('address' in d) out.address = d.address
  if ('notes' in d) out.notes = d.notes || null
  if ('items' in d) out.items = d.items || []
  if ('total' in d) out.total = Number(d.total) || 0
  if ('count' in d) out.count = Number(d.count) || 0
  if ('status' in d) out.status = d.status
  if ('paymentMethod' in d) out.payment_method = d.paymentMethod
  if ('paymentStatus' in d) out.payment_status = d.paymentStatus
  if ('transferRef' in d) out.transfer_ref = d.transferRef || null
  if ('depositDue' in d) out.deposit_due = Number(d.depositDue) || 0
  if ('remainingDue' in d) out.remaining_due = Number(d.remainingDue) || 0
  if ('depositStatus' in d) out.deposit_status = d.depositStatus || null
  if ('depositRef' in d) out.deposit_ref = d.depositRef || null
  if ('rejectReason' in d) out.reject_reason = d.rejectReason || null
  if ('depositRejectReason' in d) out.deposit_reject_reason = d.depositRejectReason || null
  if ('verifiedAt' in d) out.verified_at = d.verifiedAt || null
  if ('verifiedBy' in d) out.verified_by = d.verifiedBy || null
  if ('placedAt' in d) out.placed_at = d.placedAt
  return out
}

const mapAddressFromDb = (r) => ({
  id: r.id,
  name: r.name,
  phone: r.phone,
  gov: r.gov,
  city: r.city,
  address: r.address,
  isDefault: !!r.is_default,
  createdAt: r.created_at,
})

const mapFavoriteFromDb = (r) => ({
  id: r.id,
  productId: r.product_id,
  name: r.name,
  image: r.image,
  createdAt: r.created_at,
})

function readLocalJson(key, fallback = []) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null')
    return Array.isArray(raw) ? raw : fallback
  } catch {
    return fallback
  }
}

function writeLocalJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch {
    /* ignore */
  }
}

const localListeners = new Map()
function emitLocal(collection) {
  const set = localListeners.get(collection)
  if (!set) return
  for (const fn of set) {
    try {
      fn({ collection })
    } catch {
      /* ignore */
    }
  }
}

async function getSignedUserId() {
  if (!supabase) return null
  try {
    const { data } = await supabase.auth.getUser()
    return data?.user?.id || null
  } catch {
    return null
  }
}

const TABLE_MAP = {
  products: 'products',
  categories: 'categories',
  orders: 'orders',
  banners: 'banners',
  settings: 'store_settings',
  favorites: 'favorites',
  addresses: 'addresses',
}

function subscribeCollection(collection, callback) {
  if (!localListeners.has(collection)) localListeners.set(collection, new Set())
  localListeners.get(collection).add(callback)

  const table = TABLE_MAP[collection]
  let channel = null
  if (supabase && table) {
    channel = supabase
      .channel(`rt-${collection}-${Math.random().toString(36).slice(2, 8)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        try {
          callback({ collection })
        } catch {
          /* ignore */
        }
      })
      .subscribe()
  }

  return () => {
    localListeners.get(collection)?.delete(callback)
    if (channel && supabase) {
      try {
        void supabase.removeChannel(channel)
      } catch {
        /* ignore */
      }
    }
  }
}

export const db = {
  async selectShared(collection, _filters = {}, _options = {}) {
    if (!hasSupabaseConfig() || !supabase) {
      if (collection === 'orders') return readLocalJson(LOCAL_ORDERS_KEY, [])
      return []
    }

    if (collection === 'products') {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: true })
      if (error) throw error
      return (data || []).map(mapProductFromDb)
    }

    if (collection === 'categories') {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true })
      if (error) throw error
      return (data || []).map(mapCategoryFromDb)
    }

    if (collection === 'banners') {
      const { data, error } = await supabase.from('banners').select('*')
      if (error) throw error
      return data || []
    }

    if (collection === 'settings') {
      const { data, error } = await supabase.from('store_settings').select('*')
      if (error) throw error
      return (data || []).map((r) => ({ id: r.id, ...(r.data || {}), updatedAt: r.updated_at }))
    }

    if (collection === 'orders') {
      const uid = await getSignedUserId()
      if (uid) {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
        if (error) throw error
        const rows = (data || []).map(mapOrderFromDb)
        // Also include orders placed as guest on this same device before signing in
        try {
          const { data: guestRows } = await supabase.rpc('get_guest_orders', {
            p_device_id: getDeviceId(),
          })
          if (Array.isArray(guestRows) && guestRows.length) {
            const seen = new Set(rows.map((r) => r.id))
            for (const gr of guestRows.map(mapOrderFromDb)) {
              if (!seen.has(gr.id)) rows.push(gr)
            }
            rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          }
        } catch {
          /* ignore */
        }
        return rows
      }
      const { data, error } = await supabase.rpc('get_guest_orders', {
        p_device_id: getDeviceId(),
      })
      if (error) throw error
      return (data || []).map(mapOrderFromDb)
    }

    return []
  },

  async select(collection, filters = {}) {
    if (collection === 'favorites') {
      const uid = await getSignedUserId()
      if (!supabase || !uid) {
        const list = readLocalJson(FAV_KEY, [])
        if (filters.productId) return list.filter((x) => x.productId === filters.productId)
        return list
      }
      let query = supabase.from('favorites').select('*').order('created_at', { ascending: false })
      if (filters.productId) query = query.eq('product_id', filters.productId)
      const { data, error } = await query
      if (error) throw error
      return (data || []).map(mapFavoriteFromDb)
    }

    if (collection === 'addresses') {
      const uid = await getSignedUserId()
      if (!supabase || !uid) return []
      let query = supabase.from('addresses').select('*').order('created_at', { ascending: false })
      if (filters.isDefault === true) query = query.eq('is_default', true)
      const { data, error } = await query
      if (error) throw error
      return (data || []).map(mapAddressFromDb)
    }

    return []
  },

  async insertShared(collection, data, id) {
    if (!hasSupabaseConfig() || !supabase) {
      if (collection === 'orders') {
        const row = { ...data, id: id || `local-${Date.now()}`, createdAt: new Date().toISOString() }
        const list = readLocalJson(LOCAL_ORDERS_KEY, [])
        writeLocalJson(LOCAL_ORDERS_KEY, [row, ...list])
        emitLocal('orders')
        return row
      }
      throw new Error('لم يتم ربط Supabase بعد.')
    }

    if (collection === 'products') {
      const payload = mapProductToDb(data, id)
      const { data: row, error } = await supabase.from('products').insert(payload).select().single()
      if (error) throw error
      emitLocal('products')
      return mapProductFromDb(row)
    }

    if (collection === 'categories') {
      const payload = mapCategoryToDb(data, id)
      const { data: row, error } = await supabase.from('categories').insert(payload).select().single()
      if (error) throw error
      emitLocal('categories')
      return mapCategoryFromDb(row)
    }

    if (collection === 'orders') {
      const uid = await getSignedUserId()
      const payload = mapOrderToDb({ ...data, deviceId: getDeviceId() }, uid)
      const { error } = await supabase.from('orders').insert(payload)
      if (error) throw error
      emitLocal('orders')
      return { ...data, deviceId: payload.device_id }
    }

    throw new Error(`Unsupported shared collection: ${collection}`)
  },

  async updateShared(collection, id, patch) {
    if (!hasSupabaseConfig() || !supabase) throw new Error('لم يتم ربط Supabase بعد.')

    if (collection === 'products') {
      const { data: row, error } = await supabase
        .from('products')
        .update(mapProductToDb(patch))
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      emitLocal('products')
      return mapProductFromDb(row)
    }

    if (collection === 'categories') {
      const { data: row, error } = await supabase
        .from('categories')
        .update(mapCategoryToDb(patch))
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      emitLocal('categories')
      return mapCategoryFromDb(row)
    }

    if (collection === 'orders') {
      const { data: row, error } = await supabase
        .from('orders')
        .update(mapOrderToDb(patch, undefined))
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      emitLocal('orders')
      return mapOrderFromDb(row)
    }

    throw new Error(`Unsupported shared collection update: ${collection}`)
  },

  async upsertShared(collection, data, id) {
    if (!hasSupabaseConfig() || !supabase) throw new Error('لم يتم ربط Supabase بعد.')

    if (collection === 'banners') {
      const payload = {
        id: id || 'home',
        title: String(data.title || ''),
        subtitle: String(data.subtitle || ''),
        image: String(data.image || ''),
        cta: String(data.cta || ''),
      }
      const { data: row, error } = await supabase.from('banners').upsert(payload).select().single()
      if (error) throw error
      emitLocal('banners')
      return row
    }

    if (collection === 'settings') {
      const clean = { ...data }
      delete clean.id
      delete clean.updatedAt
      const { data: row, error } = await supabase
        .from('store_settings')
        .upsert({ id, data: clean })
        .select()
        .single()
      if (error) throw error
      emitLocal('settings')
      return { id: row.id, ...(row.data || {}), updatedAt: row.updated_at }
    }

    throw new Error(`Unsupported shared collection upsert: ${collection}`)
  },

  async deleteShared(collection, id) {
    if (!hasSupabaseConfig() || !supabase) throw new Error('لم يتم ربط Supabase بعد.')
    const table = TABLE_MAP[collection]
    if (!table) throw new Error(`Unsupported collection delete: ${collection}`)
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) throw error
    emitLocal(collection)
    return true
  },

  async insert(collection, data) {
    if (collection === 'favorites') {
      const uid = await getSignedUserId()
      if (!supabase || !uid) {
        const list = readLocalJson(FAV_KEY, [])
        if (list.some((x) => x.productId === data.productId)) return list[0]
        const item = {
          id: `fav-${Date.now().toString(36)}`,
          productId: data.productId,
          name: data.name,
          image: data.image || '',
          createdAt: new Date().toISOString(),
        }
        writeLocalJson(FAV_KEY, [item, ...list])
        emitLocal('favorites')
        return item
      }
      const { data: row, error } = await supabase
        .from('favorites')
        .upsert(
          {
            user_id: uid,
            product_id: data.productId,
            name: data.name || null,
            image: data.image || null,
          },
          { onConflict: 'user_id,product_id' },
        )
        .select()
        .single()
      if (error) throw error
      emitLocal('favorites')
      return mapFavoriteFromDb(row)
    }

    if (collection === 'addresses') {
      const uid = await getSignedUserId()
      if (!supabase || !uid) throw new Error('سجّل الدخول لحفظ العنوان')
      const { data: row, error } = await supabase
        .from('addresses')
        .insert({
          user_id: uid,
          name: data.name,
          phone: data.phone,
          gov: data.gov,
          city: data.city || '',
          address: data.address,
          is_default: !!data.isDefault,
        })
        .select()
        .single()
      if (error) throw error
      emitLocal('addresses')
      return mapAddressFromDb(row)
    }

    throw new Error(`Unsupported insert collection: ${collection}`)
  },

  async update(collection, id, patch) {
    if (collection === 'addresses') {
      const uid = await getSignedUserId()
      if (!supabase || !uid) throw new Error('سجّل الدخول أولاً')
      const out = {}
      if ('name' in patch) out.name = patch.name
      if ('phone' in patch) out.phone = patch.phone
      if ('gov' in patch) out.gov = patch.gov
      if ('city' in patch) out.city = patch.city
      if ('address' in patch) out.address = patch.address
      if ('isDefault' in patch) out.is_default = !!patch.isDefault
      const { data: row, error } = await supabase
        .from('addresses')
        .update(out)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      emitLocal('addresses')
      return mapAddressFromDb(row)
    }
    throw new Error(`Unsupported update collection: ${collection}`)
  },

  async delete(collection, id) {
    if (collection === 'favorites') {
      const uid = await getSignedUserId()
      if (!supabase || !uid) {
        const list = readLocalJson(FAV_KEY, []).filter((x) => x.id !== id)
        writeLocalJson(FAV_KEY, list)
        emitLocal('favorites')
        return true
      }
      const { error } = await supabase.from('favorites').delete().eq('id', id)
      if (error) throw error
      emitLocal('favorites')
      return true
    }

    if (collection === 'addresses') {
      const uid = await getSignedUserId()
      if (!supabase || !uid) throw new Error('سجّل الدخول أولاً')
      const { error } = await supabase.from('addresses').delete().eq('id', id)
      if (error) throw error
      emitLocal('addresses')
      return true
    }

    return false
  },

  subscribeShared(collection, callback) {
    return subscribeCollection(collection, callback)
  },

  subscribe(collection, callback) {
    return subscribeCollection(collection, callback)
  },
}
