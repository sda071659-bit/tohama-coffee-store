import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Sync theme-color meta with CSS --color-bg
;(() => {
  function sync() {
    try {
      const style = getComputedStyle(document.documentElement)
      let raw = style.getPropertyValue('--color-bg').trim()
      if (!raw) raw = style.getPropertyValue('--color-primary').trim()
      if (raw) {
        const rgb = raw.split(/\s+/).map(Number)
        if (rgb.length === 3 && rgb.every((n) => !isNaN(n))) {
          const hex = '#' + rgb.map((n) => n.toString(16).padStart(2, '0')).join('')
          const meta = document.querySelector('meta[name="theme-color"]')
          if (meta) meta.setAttribute('content', hex)
        }
      }
    } catch {
      /* ignore */
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(sync))
  } else {
    requestAnimationFrame(sync)
  }
})()

// iOS keyboard fix: track visualViewport so #root stays within visible area
;(() => {
  const vv = window.visualViewport
  const root = document.getElementById('root')
  if (!vv || !root) return

  const doc = document.documentElement

  const sync = () => {
    const kbH = Math.max(0, Math.round(window.innerHeight - vv.height))
    doc.style.setProperty('--keyboard-height', kbH + 'px')
    doc.style.setProperty('--visual-height', vv.height + 'px')

    if (vv.offsetTop === 0 && vv.height >= window.innerHeight - 1) {
      root.style.height = ''
    } else {
      root.style.height = vv.height + 'px'
    }
  }

  vv.addEventListener('resize', sync)
  vv.addEventListener('scroll', sync)

  const pin = () => {
    if (window.scrollY !== 0) window.scrollTo(0, 0)
    if (document.documentElement.scrollTop !== 0) document.documentElement.scrollTop = 0
    if (document.body.scrollTop !== 0) document.body.scrollTop = 0
  }
  window.addEventListener('scroll', pin, { passive: false })

  document.addEventListener(
    'touchend',
    (e) => {
      const el = e.target
      const dominated =
        el.tagName === 'TEXTAREA' ||
        (el.tagName === 'INPUT' && /^(text|search|url|email|password|number|tel)$/.test(el.type))
      if (!dominated || document.activeElement === el) return
      e.preventDefault()
      el.focus({ preventScroll: true })
    },
    false,
  )

  sync()
})()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
