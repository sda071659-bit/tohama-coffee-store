import { supabase, hasSupabaseConfig } from './supabaseClient'

const BUCKET = 'product-images'
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const MAX_BYTES = 5 * 1024 * 1024 // 5 MB

function extForFile(file) {
  const byType = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  }
  if (byType[file.type]) return byType[file.type]
  const raw = String(file.name || '').split('.').pop()?.toLowerCase()
  return raw && /^[a-z0-9]{2,5}$/.test(raw) ? raw : 'jpg'
}

export const storage = {
  async upload(file, folder = 'products') {
    if (!hasSupabaseConfig() || !supabase) {
      throw new Error('مساحة التخزين غير متصلة بعد — أضف إعدادات Supabase أولاً.')
    }
    if (!file) throw new Error('لم يتم اختيار أي ملف')
    if (!ALLOWED_TYPES.has(file.type)) {
      throw new Error('يُسمح برفع الصور فقط (JPG / PNG / WEBP / GIF)')
    }
    if (file.size > MAX_BYTES) {
      throw new Error('حجم الصورة يجب ألا يتجاوز 5 ميجابايت')
    }

    const cleanFolder = String(folder || 'products').replace(/[^a-z0-9/_-]/gi, '') || 'products'
    const ext = extForFile(file)
    const filename = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const path = `${cleanFolder}/${filename}`

    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type,
    })
    if (error) throw error

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
    return { url: data.publicUrl, path }
  },

  async removeByUrl(publicUrl) {
    if (!supabase || !publicUrl) return false
    const marker = `/storage/v1/object/public/${BUCKET}/`
    const idx = String(publicUrl).indexOf(marker)
    if (idx === -1) return false
    const path = decodeURIComponent(String(publicUrl).slice(idx + marker.length).split('?')[0])
    if (!path) return false
    const { error } = await supabase.storage.from(BUCKET).remove([path])
    return !error
  },
}
