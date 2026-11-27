import { Link, useNavigate } from 'react-router-dom'
import { Bath, BedDouble, Heart, MapPin } from 'lucide-react'
import { coverUrl } from '../lib/api'
import { cn, money } from '../lib/format'
import { useAuth } from '../lib/auth'
import { useSaved } from '../lib/saved'
import type { ListingPublic } from '../lib/types'
import { SafeImage } from './SafeImage'
import { VerifiedBadge } from './ui'

export function ListingCard({
  listing,
  className,
  showSave = true
}: {
  listing: ListingPublic
  className?: string
  showSave?: boolean
}) {
  const { session } = useAuth()
  const { isSaved, toggle } = useSaved()
  const navigate = useNavigate()
  const saved = isSaved(listing.id)

  return (
    <Link
      to={`/listing/${listing.id}`}
      className={cn(
        'group card block overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift',
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <SafeImage
          src={coverUrl(listing)}
          alt={listing.title}
          className="h-full w-full transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {listing.verified && <VerifiedBadge verified small />}
          {listing.featured && (
            <span className="rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-extrabold text-green-950">
              Featured
            </span>
          )}
        </div>
        {showSave && (
          <button
            type="button"
            aria-label={saved ? 'Remove from saved' : 'Save home'}
            className={cn(
              'absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full shadow-soft backdrop-blur transition',
              saved ? 'bg-red-600 text-white' : 'bg-white/90 text-green-900 hover:bg-white'
            )}
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              if (!session) {
                navigate(`/login?next=${encodeURIComponent(`/listing/${listing.id}`)}`)
                return
              }
              void toggle(listing.id)
            }}
          >
            <Heart size={16} className={saved ? 'fill-current' : ''} />
          </button>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-xl font-extrabold tracking-tight text-green-950">
            {money(listing.rent_usd)}
            <span className="ml-0.5 text-xs font-bold text-muted">/month</span>
          </p>
          <span className="shrink-0 rounded-full bg-sand px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-green-900">
            {listing.property_type}
          </span>
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-ink">{listing.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-muted">
          <MapPin size={12} /> {listing.suburb}, {listing.city}
        </p>
        <div className="mt-3 flex items-center gap-4 border-t border-black/5 pt-3 text-xs font-bold text-green-900">
          <span className="flex items-center gap-1.5">
            <BedDouble size={14} /> {listing.bedrooms} bed
          </span>
          <span className="flex items-center gap-1.5">
            <Bath size={14} /> {listing.bathrooms} bath
          </span>
          {listing.furnished && <span className="text-gold-700">Furnished</span>}
        </div>
      </div>
    </Link>
  )
}
