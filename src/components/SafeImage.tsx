import { useState } from 'react'
import { Home } from 'lucide-react'
import { cn } from '../lib/format'

export function SafeImage({
  src,
  alt,
  className,
  sizes
}: {
  src?: string | null
  alt: string
  className?: string
  sizes?: string
}) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div
        className={cn(
          'grid place-items-center bg-sand text-green-800/30',
          className
        )}
        aria-label={alt}
        role="img"
      >
        <Home size={30} />
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      sizes={sizes}
      className={cn('object-cover', className)}
      onError={() => setFailed(true)}
    />
  )
}
