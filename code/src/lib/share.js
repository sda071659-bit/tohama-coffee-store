import { db } from './db.js'

function digitsOnly(phone) {
  return String(phone || '').replace(/[^\d]/g, '')
}

export function isInAppBrowser(ua) {
  const s = ua || (typeof navigator !== 'undefined' && navigator.userAgent) || ''
  return /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|MicroMessenger|TikTok|musical_ly|Bytedance|\bLine\//i.test(s)
}

function openUrl(url) {
  if (isInAppBrowser()) {
    window.location.href = url
    return
  }
  const w = window.open(url, '_blank', 'noopener')
  if (!w) window.location.href = url
}

function waSafeText(text) {
  return String(text)
    .replace(/[\u{10000}-\u{10FFFF}\u200D\uFE0F]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/^[ \t]+|[ \t]+$/gm, '')
}

export const share = {
  whatsapp(phone, text = '') {
    const num = digitsOnly(phone)
    const clean = waSafeText(text)
    const q = clean ? `?text=${encodeURIComponent(clean)}` : ''
    openUrl(`https://wa.me/${num}${q}`)
  },

  whatsappOrder({ phone, text = '', record, collection = 'orders', id } = {}) {
    let saved = Promise.resolve({ saved: false })
    if (record && typeof record === 'object') {
      try {
        saved = db.insertShared(collection, record, id).then(
          () => ({ saved: true }),
          () => ({ saved: false }),
        )
      } catch {
        /* saving must never block the hand-off */
      }
    }
    this.whatsapp(phone, text)
    return saved
  },

  async copy(text) {
    try {
      await navigator.clipboard.writeText(String(text ?? ''))
      return true
    } catch {
      return false
    }
  },
}
