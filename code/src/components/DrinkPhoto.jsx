import { useState } from 'react'
import { Coffee } from 'lucide-react'
import { DRINK_POSTER } from '../drinkImages'

// يعرض كوب المشروب من صورة منيو بن تهامة: الصورة كاملة في الخلفية والظاهر منها هو
// المنطقة الخاصة بهذا المشروب فقط، فتأخذ كل بطاقة صورة مشروبها لا صورة المنيو كاملة.
export default function DrinkPhoto({ crop, alt = '', className = '' }) {
  const [ratio, setRatio] = useState(null) // ارتفاع الصورة / عرضها
  const [failed, setFailed] = useState(false)

  const h = (crop && crop.h) || 0.3
  const feath = (crop && crop.feather) || 0
  const widthPct = ratio ? 100 / (h * ratio) : null

  if (failed || !crop) {
    return (
      <div className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-white via-[#FAF6EF] to-[#F0E6D6] ${className}`}>
        <span className="w-10 h-10 rounded-full bg-white border border-[#E4D9C6] grid place-items-center">
          <Coffee className="w-5 h-5 text-[#B08A5A]" />
        </span>
        <span className="text-[11px] px-3 text-[#565959] leading-4 line-clamp-2 text-center">{alt}</span>
      </div>
    )
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-white ${className}`}>
      <img
        src={(crop && crop.src) || DRINK_POSTER}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={(e) => setRatio(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth || 0.667)}
        onError={() => setFailed(true)}
        style={
          ratio
            ? {
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: `${widthPct}%`,
                maxWidth: 'none',
                height: 'auto',
                transform: `translate(${-crop.x * 100}%, ${-crop.y * 100}%)`,
                // الأدوات النحاسية: خلفيتها البيضاء تذوب في البطاقة فتبقى الأداة وحدها بلا إطار
                mixBlendMode: feath ? 'multiply' : undefined,
                // إخفاء حواف الأكواب المجاورة وما تحت الكوب — يظهر كوب هذا المشروب وحده
                clipPath: crop.w
                  ? `inset(${Math.max(0, crop.y0 ?? crop.y - h / 2) * 100}% ${Math.max(0, 1 - crop.x - crop.w / 2) * 100}% ${Math.max(0, 1 - (crop.y1 ?? crop.y + h / 2)) * 100}% ${Math.max(0, crop.x - crop.w / 2) * 100}%)`
                  : undefined,
              }
            : { position: 'absolute', left: 0, top: 0, width: '100%', opacity: 0 }
        }
        className="select-none pointer-events-none"
      />
      {feath > 0 ? (
        <>
          <span
            className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-white to-transparent"
            style={{ height: `${feath * 100}%` }}
          />
          <span
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-white to-transparent"
            style={{ height: `${feath * 100}%` }}
          />
          <span
            className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-white to-transparent"
            style={{ width: `${feath * 100}%` }}
          />
          <span
            className="pointer-events-none absolute inset-y-0 right-0 bg-gradient-to-l from-white to-transparent"
            style={{ width: `${feath * 100}%` }}
          />
        </>
      ) : null}
    </div>
  )
}
