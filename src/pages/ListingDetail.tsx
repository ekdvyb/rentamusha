import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Bath,
  BedDouble,
  CalendarDays,
  Check,
  Droplets,
  Flag,
  Heart,
  Home as HomeIcon,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
  Sofa,
  Sparkles,
  Zap
} from 'lucide-react'
import {
  fetchListingDetail,
  photoUrl,
  recordListingView,
  startConversation,
  type ListingDetailResult
} from '../lib/api'
import { formatDate, money, safeError, telLink, timeAgo, whatsappLink } from '../lib/format'
import { useAuth } from '../lib/auth'
import { useSaved } from '../lib/saved'
import { useToast } from '../lib/toast'
import type { Listing } from '../lib/types'
import { MapView } from '../components/MapView'
import { ReportModal } from '../components/ReportModal'
import { SafeImage } from '../components/SafeImage'
import {
  Avatar,
  EmptyState,
  PageLoader,
  StatusBadge,
  TrustNote,
  VerifiedBadge
} from '../components/ui'

export function ListingDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { session } = useAuth()
  const { isSaved, toggle } = useSaved()

  const [result, setResult] = useState<ListingDetailResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')
  const [activePhoto, setActivePhoto] = useState(0)
  const [reportOpen, setReportOpen] = useState(false)
  const [startingChat, setStartingChat] = useState(false)

  const loginNext = `/login?next=${encodeURIComponent(`/listing/${id}`)}`

  useEffect(() => {
    if (!id) return
    let active = true
    setLoading(true)
    setNotFound(false)
    setError('')
    fetchListingDetail(id, Boolean(session))
      .then((data) => {
        if (!active) return
        if (!data) {
          setNotFound(true)
          return
        }
        setResult(data)
        setActivePhoto(0)
      })
      .catch((err) => {
        if (active) setError(safeError(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, session])

  useEffect(() => {
    if (!id) return
    const key = `rm:viewed:${id}`
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
    void recordListingView(id)
  }, [id])

  const listing = result?.listing
  const privateListing = result?.privateView ? (result.listing as Listing) : null
  const landlord = result?.landlord
  const photos = result?.photos ?? []
  const saved = listing ? isSaved(listing.id) : false

  useEffect(() => {
    if (!listing) return
    document.title = `${listing.title} · RentaMusha`
    return () => {
      document.title = 'RentaMusha — Real homes. Real landlords.'
    }
  }, [listing?.title])

  if (loading) return <PageLoader label="Opening this home…" />

  if (notFound) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon={<HomeIcon size={24} />}
          title="This home is no longer available"
          body="It may have been rented, removed by the landlord, or the link is wrong."
          action={
            <Link to="/search" className="btn-primary btn-sm">
              Browse other homes
            </Link>
          }
        />
      </div>
    )
  }

  if (error || !listing) {
    return (
      <div className="container-x py-16">
        <EmptyState
          title="We could not load this listing"
          body={error || 'Please try again in a moment.'}
          action={
            <button type="button" className="btn-primary btn-sm" onClick={() => window.location.reload()}>
              Try again
            </button>
          }
        />
      </div>
    )
  }

  const mainPhoto = photos[activePhoto] ?? photos[0] ?? null
  const isOwner = Boolean(session && listing.landlord_id === session.user.id)
  const canSeeContact = Boolean(result?.privateView && landlord)
  const mapListing = [
    {
      id: listing.id,
      title: listing.title,
      rent_usd: Number(listing.rent_usd),
      suburb: listing.suburb,
      map_lat: listing.map_lat,
      map_lng: listing.map_lng
    }
  ]

  async function openChat() {
    if (!session) {
      navigate(loginNext)
      return
    }
    setStartingChat(true)
    try {
      const conversationId = await startConversation(listing!.id)
      navigate(`/inbox/${conversationId}`)
    } catch (err) {
      toast(safeError(err), 'error')
    } finally {
      setStartingChat(false)
    }
  }

  async function share() {
    const url = `${window.location.origin}${import.meta.env.BASE_URL}#/listing/${listing!.id}`
    try {
      if (navigator.share) {
        await navigator.share({ title: listing!.title, text: 'Found this home on RentaMusha', url })
      } else {
        await navigator.clipboard.writeText(url)
        toast('Listing link copied')
      }
    } catch {
      // sharing was cancelled
    }
  }

  function save() {
    if (!session) {
      navigate(loginNext)
      return
    }
    void toggle(listing!.id)
  }

  function report() {
    if (!session) {
      navigate(loginNext)
      return
    }
    setReportOpen(true)
  }

  const whatsappMessage = `Hi ${landlord?.full_name || 'there'}, I saw your listing "${listing.title}" on RentaMusha. Is it still available?`

  return (
    <div className="container-x py-6 lg:py-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-green-800 hover:underline"
      >
        <ArrowLeft size={14} /> Back to homes
      </button>

      {privateListing && privateListing.status !== 'active' && (
        <div className="mb-4 flex items-start gap-3 rounded-2xl bg-gold-50 px-4 py-3 text-sm font-semibold text-gold-900 ring-1 ring-gold-400/30">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <div>
            This listing is <StatusBadge status={privateListing.status} />.{' '}
            {privateListing.status === 'pending'
              ? 'An admin is reviewing it before it goes live.'
              : privateListing.status === 'rejected'
                ? privateListing.rejection_reason || 'Please edit it and resubmit.'
                : 'It is not visible to tenants right now.'}
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.55fr_.95fr]">
        <div className="min-w-0">
          <div className="overflow-hidden rounded-[1.75rem] bg-sand shadow-card">
            <SafeImage
              src={mainPhoto ? photoUrl(mainPhoto) : undefined}
              alt={listing.title}
              className="aspect-[16/10] w-full"
            />
          </div>

          {photos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhoto(index)}
                  className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                    index === activePhoto ? 'ring-green-600' : 'ring-transparent hover:ring-green-600/40'
                  }`}
                  aria-label={`Photo ${index + 1}`}
                >
                  <SafeImage src={photoUrl(photo)} alt="" className="h-full w-full" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              {listing.verified && <VerifiedBadge verified />}
              {listing.featured && (
                <span className="rounded-full bg-gold-400 px-2.5 py-1 text-xs font-extrabold text-green-950">
                  Featured
                </span>
              )}
              <span className="rounded-full bg-sand px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-green-900">
                {listing.property_type}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-green-950 sm:text-4xl">
              {listing.title}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-muted">
              <MapPin size={15} className="text-green-600" />
              {listing.suburb}, {listing.city}
              {privateListing?.address_line && (
                <span className="text-green-800"> · {privateListing.address_line}</span>
              )}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Fact icon={<BedDouble size={17} />} label="Bedrooms" value={`${listing.bedrooms}`} />
              <Fact icon={<Bath size={17} />} label="Bathrooms" value={`${listing.bathrooms}`} />
              <Fact icon={<Sofa size={17} />} label="Furnished" value={listing.furnished ? 'Yes' : 'No'} />
              <Fact
                icon={<CalendarDays size={17} />}
                label="Available"
                value={listing.available_from ? formatDate(listing.available_from) : 'Now'}
              />
            </div>

            <section className="mt-8">
              <h2 className="text-lg font-extrabold text-green-950">About this home</h2>
              <div className="mt-2 space-y-3 text-sm leading-relaxed text-ink/80">
                {listing.description.split('\n').filter(Boolean).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>

            {listing.amenities.length > 0 && (
              <section className="mt-8">
                <h2 className="text-lg font-extrabold text-green-950">What is included</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {listing.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-green-900 ring-1 ring-green-900/10"
                    >
                      <Check size={12} className="text-green-600" /> {amenity}
                    </span>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-8 grid gap-4 sm:grid-cols-2">
              <InfoCard
                icon={<Droplets size={18} />}
                title="Water"
                lines={[listing.water_source, listing.water_reliability].filter(Boolean) as string[]}
              />
              <InfoCard
                icon={<Zap size={18} />}
                title="Electricity"
                lines={[listing.electricity].filter(Boolean) as string[]}
              />
            </section>

            {listing.security.length > 0 && (
              <section className="mt-8">
                <h2 className="text-lg font-extrabold text-green-950">Security</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {listing.security.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800"
                    >
                      <ShieldCheck size={13} /> {item}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {listing.house_rules && (
              <section className="mt-8">
                <h2 className="text-lg font-extrabold text-green-950">House rules</h2>
                <p className="mt-2 rounded-2xl bg-white p-4 text-sm leading-relaxed text-ink/80 ring-1 ring-black/5">
                  {listing.house_rules}
                </p>
              </section>
            )}

            <section className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-green-950">Location</h2>
                <span className="text-xs font-semibold text-muted">
                  {canSeeContact ? 'Exact pin visible to signed-in users' : 'Approximate area shown'}
                </span>
              </div>
              <div className="mt-3 overflow-hidden rounded-2xl ring-1 ring-black/5">
                <MapView listings={mapListing} height={320} zoom={14} />
              </div>
              {!canSeeContact && (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-muted">
                  <Lock size={13} className="mt-0.5 shrink-0" />
                  The exact address is shared with signed-in users to protect the landlord&apos;s privacy.
                </p>
              )}
            </section>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <TrustNote>Never pay a deposit before you have viewed the home in person.</TrustNote>
              <TrustNote>Ask for a written receipt with the amount, date and property address.</TrustNote>
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-3xl font-extrabold tracking-tight text-green-950">
                  {money(listing.rent_usd)}
                  <span className="text-sm font-bold text-muted">/month</span>
                </p>
                <p className="mt-1 text-xs font-semibold text-muted">
                  Deposit {money(listing.deposit_usd)} · {listing.suburb}
                </p>
              </div>
              <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-green-700">
                Free to contact
              </span>
            </div>

            <div className="mt-5 border-t border-black/5 pt-5">
              {isOwner ? (
                <div className="rounded-2xl bg-green-50 p-4 text-center">
                  <p className="text-sm font-extrabold text-green-950">This is your listing</p>
                  <p className="mt-1 text-xs text-muted">Manage photos, price and availability from your dashboard.</p>
                  <Link to="/dashboard" className="btn-primary btn-sm mt-3 w-full">
                    Open dashboard
                  </Link>
                </div>
              ) : canSeeContact && landlord ? (
                <div>
                  <div className="flex items-center gap-3">
                    <Avatar name={landlord.full_name} src={landlord.avatar_url} size={46} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-extrabold text-green-950">{landlord.full_name}</p>
                        <VerifiedBadge verified={landlord.verified} small />
                      </div>
                      <p className="text-xs font-semibold capitalize text-muted">
                        {landlord.account_type === 'agent' ? 'Registered agent' : 'Property owner'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-2">
                    <a
                      href={telLink(landlord.phone)}
                      className="btn-primary w-full"
                      aria-disabled={!landlord.phone}
                    >
                      <Phone size={16} /> {landlord.phone || 'Phone not added'}
                    </a>
                    <a
                      href={whatsappLink(landlord.whatsapp || landlord.phone, whatsappMessage)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-gold w-full"
                    >
                      <MessageCircle size={16} /> WhatsApp landlord
                    </a>
                    <button
                      type="button"
                      onClick={() => void openChat()}
                      disabled={startingChat}
                      className="btn-outline w-full"
                    >
                      <MessageCircle size={16} /> {startingChat ? 'Opening chat…' : 'Chat on RentaMusha'}
                    </button>
                  </div>

                  <p className="mt-3 text-center text-[11px] font-medium text-muted">
                    Mention RentaMusha when you call. Never pay before viewing.
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-green-50 text-green-700">
                    <Lock size={22} />
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-green-950">
                    Contact details are protected
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Sign in free to see the landlord&apos;s phone number, WhatsApp and exact address.
                  </p>
                  <Link to={loginNext} className="btn-primary mt-4 w-full">
                    Log in to contact
                  </Link>
                  <p className="mt-2 text-[11px] font-semibold text-muted">
                    No payment. No subscription. Just a safe account.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-black/5 pt-4">
              <button
                type="button"
                onClick={save}
                className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-bold transition ${
                  saved ? 'bg-red-50 text-red-700' : 'text-green-900 hover:bg-green-50'
                }`}
              >
                <Heart size={17} className={saved ? 'fill-current' : ''} />
                {saved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => void share()}
                className="flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-bold text-green-900 transition hover:bg-green-50"
              >
                <Share2 size={17} />
                Share
              </button>
              <button
                type="button"
                onClick={report}
                className="flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-bold text-green-900 transition hover:bg-red-50 hover:text-red-700"
              >
                <Flag size={17} />
                Report
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-4 text-[11px] font-semibold text-muted">
              <span className="flex items-center gap-1.5">
                <Sparkles size={12} className="text-gold-500" />
                Listed {timeAgo(listing.created_at)}
              </span>
              <span>
                {listing.views} {listing.views === 1 ? 'view' : 'views'}
              </span>
            </div>
          </div>

          <div className="card mt-4 p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <ShieldCheck size={17} className="text-green-600" /> RentaMusha safety
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              <li>• View the home before paying anything.</li>
              <li>• Ask for the rates bill or title deed.</li>
              <li>• Keep a signed receipt for every payment.</li>
              <li>• Report anything suspicious — we act on every report.</li>
            </ul>
            <Link to="/safety" className="mt-3 inline-block text-xs font-bold text-green-700 hover:underline">
              Read the full safety guide →
            </Link>
          </div>
        </aside>
      </div>

      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} listingId={listing.id} />
    </div>
  )
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-3 ring-1 ring-black/5">
      <div className="flex items-center gap-1.5 text-green-700">{icon}</div>
      <p className="mt-2 text-[10px] font-extrabold uppercase tracking-wide text-muted">{label}</p>
      <p className="text-sm font-extrabold text-green-950">{value}</p>
    </div>
  )
}

function InfoCard({
  icon,
  title,
  lines
}: {
  icon: React.ReactNode
  title: string
  lines: string[]
}) {
  if (!lines.length) return null
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
      <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
        <span className="text-green-700">{icon}</span> {title}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">{lines.join(' · ')}</p>
    </div>
  )
}
