import { useEffect, useState } from 'react'
import { Coffee } from 'lucide-react'
import { photoUrl } from '../seed'
import DrinkPhoto from './DrinkPhoto'

// منتج بلا صورة: بطاقة هادية بلون كريمي تحمل اسم المنتج (بدل صورة غير حقيقية).
function Placeholder({ name, className }) {
  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center text-center gap-2 bg-gradient-to-br from-white via-[#FAF6EF] to-[#F0E6D6] ${className}`}
    >
      <span className="w-10 h-10 rounded-full bg-white border border-[#E4D9C6] grid place-items-center shadow-[0_1px_2px_rgba(15,17,17,0.06)]">
        <Coffee className="w-5 h-5 text-[#B08A5A]" />
      </span>
      <span className="text-[11px] px-3 text-[#565959] leading-4 line-clamp-2">{name}</span>
    </div>
  )
}

export default function ProductImage({
  image,
  name,
  crop = null,
  className = '',
  imgClassName = '',
  contain = false,
}) {
  const [state, setState] = useState('loading')
  const url = photoUrl(image, 900)

  useEffect(() => {
    setState('loading')
  }, [url])

  // مشروب: يعرض كوبه من صورة منيو بن تهامة
  if (crop && !url) return <DrinkPhoto crop={crop} alt={name} className={className} />
  const fit = contain ? 'object-contain p-2' : 'object-cover'

  if (!url || state === 'error') {
    return <Placeholder name={name} className={className} />
  }

  return (
    <div className={`relative w-full h-full ${contain ? 'bg-white' : ''} ${className}`}>
      {state === 'loading' && <div className="absolute inset-0 skeleton rounded-md" />}
      <img
        src={url}
        alt={name}
        loading="lazy"
        onLoad={() => setState('loaded')}
        onError={() => setState('error')}
        className={`w-full h-full ${fit} transition-opacity duration-300 ${
          state === 'loaded' ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  )
}
