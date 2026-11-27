import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { fetchSavedListings } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useSaved } from '../lib/saved'
import type { ListingPublic } from '../lib/types'
import { ListingCard } from '../components/ListingCard'
import { EmptyState, PageLoader } from '../components/ui'

export function SavedPage() {
  const { session } = useAuth()
  const { ids, loading: savedLoading } = useSaved()
  const [listings, setListings] = useState<ListingPublic[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) return
    let active = true
    setLoading(true)
    fetchSavedListings(session.user.id)
      .then((rows) => {
        if (active) setListings(rows)
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [session])

  useEffect(() => {
    if (savedLoading) return
    setListings((current) => current.filter((listing) => ids.has(listing.id)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids, savedLoading])

  if (!session || loading) return <PageLoader label="Loading your saved homes…" />

  return (
    <div className="container-x py-8 lg:py-10">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">Saved homes</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-green-950">Your shortlist</h1>
        <p className="mt-1 text-sm text-muted">
          Keep the homes you like in one place. Tap the heart again to remove one.
        </p>
      </div>

      {listings.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<Heart size={24} />}
            title="No saved homes yet"
            body="Tap the heart on any listing to keep it here while you decide."
            action={
              <Link to="/search" className="btn-primary btn-sm">
                Browse homes
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  )
}
