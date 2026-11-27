import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Eye,
  Home as HomeIcon,
  Pencil,
  PlusCircle,
  RotateCcw,
  Trash2,
  Users
} from 'lucide-react'
import {
  deleteListing,
  fetchLandlordRecommendations,
  fetchMyListings,
  photoUrl,
  renewListing,
  setListingStatus,
  setTenantRecommendationStatus
} from '../lib/api'
import { money, safeError, timeAgo } from '../lib/format'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import type { Listing, ListingPhoto, TenantRecommendation } from '../lib/types'
import { SafeImage } from '../components/SafeImage'
import { EmptyState, PageLoader, StatusBadge, VerifiedBadge } from '../components/ui'

type MyListing = Listing & { listing_photos: ListingPhoto[] }

export function DashboardPage() {
  const { profile } = useAuth()
  const toast = useToast()
  const [listings, setListings] = useState<MyListing[]>([])
  const [recommendations, setRecommendations] = useState<TenantRecommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    let active = true
    Promise.all([fetchMyListings(profile.id), fetchLandlordRecommendations()])
      .then(([rows, recommendationRows]) => {
        if (!active) return
        setListings(rows)
        setRecommendations(recommendationRows)
      })
      .catch((error) => {
        if (active) toast(safeError(error), 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [profile, toast])

  async function refresh() {
    if (!profile) return
    const [rows, recommendationRows] = await Promise.all([
      fetchMyListings(profile.id),
      fetchLandlordRecommendations()
    ])
    setListings(rows)
    setRecommendations(recommendationRows)
  }

  async function updateRecommendation(item: TenantRecommendation, status: 'contacted' | 'shared' | 'closed') {
    setBusyId(item.id)
    try {
      await setTenantRecommendationStatus(item.id, status)
      await refresh()
      toast(`Recommendation marked ${status}.`)
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function markRented(listing: MyListing) {
    if (!window.confirm(`Mark “${listing.title}” as rented? It will disappear from search.`)) return
    setBusyId(listing.id)
    try {
      await setListingStatus(listing.id, 'rented')
      await refresh()
      toast('Marked as rented.')
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function renew(listing: MyListing) {
    setBusyId(listing.id)
    try {
      await renewListing(listing.id)
      await refresh()
      toast('Listing renewed for another 30 days.')
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function remove(listing: MyListing) {
    if (!window.confirm(`Delete “${listing.title}”? This cannot be undone.`)) return
    setBusyId(listing.id)
    try {
      await deleteListing(listing.id)
      setListings((current) => current.filter((row) => row.id !== listing.id))
      toast('Listing deleted.')
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setBusyId(null)
    }
  }

  if (!profile || loading) return <PageLoader label="Loading your dashboard…" />

  const activeCount = listings.filter((listing) => listing.status === 'active').length
  const pendingCount = listings.filter((listing) => listing.status === 'pending').length
  const rentedCount = listings.filter((listing) => listing.status === 'rented').length
  const totalViews = listings.reduce((sum, listing) => sum + (listing.views ?? 0), 0)
  const profileIncomplete = !profile.phone || !profile.whatsapp

  return (
    <div className="container-x py-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">Landlord dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-green-950">
            Mhoro, {profile.full_name.split(' ')[0] || 'landlord'}.
          </h1>
          <p className="mt-1 text-sm text-muted">Your listings, photos and availability.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {profile.role === 'admin' && (
            <Link to="/admin" className="btn-outline">
              <BadgeCheck size={16} /> Admin console
            </Link>
          )}
          <Link to="/dashboard/new" className="btn-primary">
            <PlusCircle size={16} /> New listing
          </Link>
        </div>
      </div>

      {profileIncomplete && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gold-50 px-4 py-3 ring-1 ring-gold-400/30">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-gold-700" />
            <div>
              <p className="text-sm font-extrabold text-gold-900">Finish your profile</p>
              <p className="text-xs text-gold-800">
                Add a phone and WhatsApp number so tenants can reach you after they sign in.
              </p>
            </div>
          </div>
          <Link to="/profile" className="btn-gold btn-sm shrink-0">
            Complete profile
          </Link>
        </div>
      )}

      {!profile.verified && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-white px-4 py-3 ring-1 ring-black/5">
          <BadgeCheck size={18} className="mt-0.5 shrink-0 text-green-600" />
          <div>
            <p className="text-sm font-extrabold text-green-950">Get the Verified badge</p>
            <p className="text-xs text-muted">
              We check landlord accounts after a short phone call or visit. The badge appears on your
              listings.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Live listings" value={activeCount} tone="green" />
        <Stat label="In review" value={pendingCount} tone="gold" />
        <Stat label="Rented" value={rentedCount} tone="blue" />
        <Stat label="Total views" value={totalViews} tone="plain" />
      </div>

      {recommendations.length > 0 && (
        <section className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
                Neighbour recommendations
              </p>
              <h2 className="mt-1 flex items-center gap-2 text-lg font-extrabold text-green-950">
                <Users size={17} className="text-green-700" /> People neighbours vouch for
              </h2>
              <p className="mt-1 text-xs text-muted">
                Private referrals for your homes. They are not public reviews.
              </p>
            </div>
            <span className="text-xs font-semibold text-muted">{recommendations.length} shown</span>
          </div>

          <div className="mt-3 space-y-3">
            {recommendations.map((item) => (
              <div key={item.id} className="card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-green-700">
                        {item.status}
                      </span>
                      <span className="rounded-full bg-sand px-2.5 py-1 font-mono text-[10px] font-extrabold text-green-900">
                        {item.reference_code}
                      </span>
                      <span className="text-xs font-bold text-muted">{timeAgo(item.created_at)}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-green-950">{item.tenant_name}</h3>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.tenant_phone} · {item.tenant_email || 'no tenant email'} ·{' '}
                      {[item.bedrooms ? `${item.bedrooms} bed` : '', item.budget_usd != null ? `${money(item.budget_usd)}/month` : '']
                        .filter(Boolean)
                        .join(' · ') || 'needs not specified'}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Recommended by {item.recommender_name} · {item.recommender_phone}
                    </p>
                    <p className="mt-2 rounded-xl bg-sand px-3 py-2 text-xs leading-relaxed text-ink/80">
                      {item.reason}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.status !== 'contacted' && (
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        disabled={busyId === item.id}
                        onClick={() => void updateRecommendation(item, 'contacted')}
                      >
                        Mark contacted
                      </button>
                    )}
                    {item.status !== 'closed' && (
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        disabled={busyId === item.id}
                        onClick={() => void updateRecommendation(item, 'closed')}
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-green-950">Your homes</h2>
          <span className="text-xs font-semibold text-muted">{listings.length} total</span>
        </div>

        {listings.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={<HomeIcon size={24} />}
              title="List your first house"
              body="It takes about five minutes. Add photos and details, then we review the listing before it goes live."
              action={
                <Link to="/dashboard/new" className="btn-primary btn-sm">
                  <PlusCircle size={15} /> Start a listing
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {listings.map((listing) => (
              <div key={listing.id} className="card overflow-hidden sm:flex">
                <div className="sm:w-56 sm:shrink-0">
                  <SafeImage
                    src={photoUrl(listing.listing_photos?.[0])}
                    alt={listing.title}
                    className="h-44 w-full sm:h-full"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={listing.status} />
                        {listing.verified && <VerifiedBadge verified small />}
                        {listing.featured && (
                          <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-extrabold text-gold-800">
                            Featured
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 text-base font-extrabold leading-snug text-green-950">
                        {listing.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-muted">
                        {listing.suburb}, {listing.city} · {money(listing.rent_usd)}/month ·{' '}
                        {listing.bedrooms} bed · {listing.bathrooms} bath
                      </p>
                    </div>
                    <Link to={`/listing/${listing.id}`} className="btn-ghost btn-sm shrink-0">
                      <Eye size={14} /> View
                    </Link>
                  </div>

                  {listing.status === 'pending' && (
                    <p className="mt-3 rounded-xl bg-gold-50 px-3 py-2 text-xs font-semibold text-gold-900">
                      In review. We will approve it shortly. You can still edit the details.
                    </p>
                  )}
                  {listing.status === 'rejected' && listing.rejection_reason && (
                    <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                      Rejected: {listing.rejection_reason}
                    </p>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <div className="flex items-center gap-3 text-[11px] font-semibold text-muted">
                      <span className="flex items-center gap-1">
                        <Eye size={13} /> {listing.views} {listing.views === 1 ? 'view' : 'views'}
                      </span>
                      <span>Updated {timeAgo(listing.updated_at)}</span>
                      <span>{listing.listing_photos?.length ?? 0} photos</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link to={`/dashboard/edit/${listing.id}`} className="btn-outline btn-sm">
                        <Pencil size={13} /> Edit
                      </Link>
                      {(listing.status === 'active' || listing.status === 'rented') && (
                        <button
                          type="button"
                          className="btn-outline btn-sm"
                          onClick={() => void renew(listing)}
                          disabled={busyId === listing.id}
                        >
                          <RotateCcw size={13} /> Renew
                        </button>
                      )}
                      {listing.status === 'active' && (
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          onClick={() => void markRented(listing)}
                          disabled={busyId === listing.id}
                        >
                          <CheckCircle2 size={13} /> Mark rented
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-ghost btn-sm text-red-700 hover:bg-red-50"
                        onClick={() => void remove(listing)}
                        disabled={busyId === listing.id}
                        aria-label="Delete listing"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  tone
}: {
  label: string
  value: number
  tone: 'green' | 'gold' | 'blue' | 'plain'
}) {
  const tones = {
    green: 'bg-green-50 text-green-800',
    gold: 'bg-gold-50 text-gold-800',
    blue: 'bg-blue-50 text-blue-800',
    plain: 'bg-white text-green-950'
  }
  return (
    <div className={`rounded-2xl p-4 ring-1 ring-black/5 ${tones[tone]}`}>
      <p className="text-2xl font-extrabold tracking-tight">{value}</p>
      <p className="mt-0.5 text-[11px] font-extrabold uppercase tracking-wide opacity-70">{label}</p>
    </div>
  )
}
