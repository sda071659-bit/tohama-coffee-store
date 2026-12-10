import { auth } from './auth'
import { hasSupabaseConfig } from './supabaseClient'

// Clean RTL Arabic customer sign-in/sign-up modal powered by Supabase Auth.
export function showAuthModal() {
  return new Promise((resolve) => {
    const existing = document.getElementById('tohama-auth-modal')
    if (existing) existing.remove()

    const overlay = document.createElement('div')
    overlay.id = 'tohama-auth-modal'
    overlay.dir = 'rtl'
    overlay.className =
      'fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4'

    let mode = 'login' // 'login' | 'signup'

    const close = (result = null) => {
      overlay.remove()
      resolve(result)
    }

    const render = (errorMsg = '', infoMsg = '') => {
      const configured = hasSupabaseConfig()
      overlay.innerHTML = `
        <div class="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl p-5 text-[#0F1111]" role="dialog" aria-modal="true">
          <div class="flex items-center justify-between mb-3">
            <h2 class="font-display font-extrabold text-[18px]">
              ${mode === 'login' ? 'تسجيل الدخول — بن تهامة' : 'إنشاء حساب جديد'}
            </h2>
            <button type="button" data-close class="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-600" aria-label="إغلاق">✕</button>
          </div>
          ${
            !configured
              ? `<div class="bg-[#FFF3E0] border border-[#FF9900]/40 text-[#9A4200] text-[12.5px] rounded-lg p-3 mb-3 leading-6">
                  التطبيق يعمل حالياً في الوضع المحلي التجريبي قبل ربط Supabase. يمكنك التسوق وإرسال الطلبات عبر واتساب بحرية.
                </div>`
              : ''
          }
          <form data-form class="space-y-3">
            ${
              mode === 'signup'
                ? `<div>
                    <label class="text-[12px] font-bold block mb-1">الاسم</label>
                    <input name="displayName" type="text" placeholder="اسمك الكامل" class="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13.5px] outline-none focus:border-[#FF9900]" />
                  </div>`
                : ''
            }
            <div>
              <label class="text-[12px] font-bold block mb-1">البريد الإلكتروني</label>
              <input name="email" type="email" dir="ltr" required placeholder="name@example.com" class="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13.5px] outline-none focus:border-[#FF9900]" />
            </div>
            <div>
              <label class="text-[12px] font-bold block mb-1">كلمة المرور</label>
              <input name="password" type="password" dir="ltr" required minlength="6" placeholder="••••••••" class="w-full border border-neutral-300 rounded-md px-3 py-2 text-[13.5px] outline-none focus:border-[#FF9900]" />
            </div>
            ${errorMsg ? `<div class="text-[12px] font-bold text-[#CC0C39] bg-[#FDECEF] border border-[#CC0C39]/25 rounded-md px-3 py-2">${errorMsg}</div>` : ''}
            ${infoMsg ? `<div class="text-[12px] font-bold text-[#067D62] bg-[#E7F6EF] border border-[#067D62]/25 rounded-md px-3 py-2">${infoMsg}</div>` : ''}
            <button type="submit" ${!configured ? 'disabled' : ''} class="btn-orange w-full rounded-full py-2.5 text-[14px] font-bold disabled:opacity-50">
              ${mode === 'login' ? 'دخول' : 'إنشاء الحساب'}
            </button>
          </form>
          <div class="mt-3 text-center text-[12.5px] text-neutral-600">
            ${
              mode === 'login'
                ? 'ليس لديك حساب؟ <button type="button" data-toggle class="link-blue font-bold">إنشاء حساب جديد</button>'
                : 'لديك حساب بالفعل؟ <button type="button" data-toggle class="link-blue font-bold">تسجيل الدخول</button>'
            }
          </div>
        </div>
      `

      overlay.querySelector('[data-close]')?.addEventListener('click', () => close(null))
      overlay.querySelector('[data-toggle]')?.addEventListener('click', () => {
        mode = mode === 'login' ? 'signup' : 'login'
        render()
      })
      overlay.querySelector('[data-form]')?.addEventListener('submit', async (e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        const email = String(fd.get('email') || '').trim()
        const password = String(fd.get('password') || '')
        const displayName = String(fd.get('displayName') || '').trim()
        const btn = e.currentTarget.querySelector('button[type="submit"]')
        if (btn) {
          btn.disabled = true
          btn.textContent = 'جارٍ المتابعة…'
        }
        try {
          if (mode === 'login') {
            const user = await auth.signInWithPassword(email, password)
            close({ user })
          } else {
            const res = await auth.signUp(email, password, displayName)
            if (res?.session?.user) {
              close({ user: res.session.user })
            } else {
              render('', 'تم إنشاء الحساب! تحقق من بريدك الإلكتروني لتأكيد الحساب ثم سجّل الدخول.')
            }
          }
        } catch (err) {
          const msg = err?.message || 'تعذّر تسجيل الدخول — تحقق من البريد وكلمة المرور'
          render(msg.includes('Invalid login') ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة' : msg)
        }
      })
    }

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close(null)
    })

    render()
    document.body.appendChild(overlay)
  })
}
