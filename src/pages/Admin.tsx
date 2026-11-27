import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck,
  CheckCircle2,
  ExternalLink,
  Flag,
  HandHeart,
  Home as HomeIcon,
  Loader2,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Star,
  Users,
  XCircle
} from 'lucide-react'
import {
  fetchAdminCounts,
  fetchAdminLandlords,
  fetchAdminListings,
  fetchDonations,
  fetchLandlordLeads,
  fetchReports,
  setDonationStatus,
  setLandlordLeadStatus,
  setLandlordVerified,
  setListingStatus,
  setReportStatus,
  updateListing
} from '../lib/api'
import { formatDate, money, safeError, timeAgo } from '../lib/format'
import { useToast } from '../lib/toast'
import type {
  Donation,
  LandlordLead,
  LandlordLeadStatus,
  Listing,
  Profile,
  Report
} from '../lib/types'
import { Avatar, EmptyState, PageLoader, StatusBadge, VerifiedBadge } from '../components/ui'

type AdminListing = Listing & {
  landlord?: {
    full_name: string
    phone: string | null
    verified: boolean
    account_type: string | null
  } | null
}

type Tab = 'listings' | 'leads' | 'landlords' | 'reports' | 'donations'

export function AdminPage() {
  const toast = useToast()
  const [tab, setTab] = useState<Tab>('listings')
  const [listingFilter, setListingFilter] = useState<'pending' | 'active' | 'all'>('pending')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [listings, setListings] = useState<AdminListing[]>([])
  const [leads, setLeads] = useState<LandlordLead[]>([])
  const [landlords, setLandlords] = useState<Profile[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [counts, setCounts] = useState({ pending: 0, openReports: 0, landlords: 0, newLeads: 0 })

  async function loadAll() {
    const [listingRows, leadRows, landlordRows, reportRows, donationRows, countRows] =
      await Promise.all([
        fetchAdminListings(),
        fetchLandlordLeads(),
        fetchAdminLandlords(),
        fetchReports(),
        fetchDonations(),
        fetchAdminCounts()
      ])
    setListings(listingRows as AdminListing[])
    setLeads(leadRows)
    setLandlords(landlordRows)
    setReports(reportRows)
    setDonations(donationRows)
    setCounts(countRows)
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    loadAll()
      .catch((error) => {
        if (active) toast(safeError(error), 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function refresh() {
    try {
      await loadAll()
    } catch (error) {
      toast(safeError(error), 'error')
    }
  }

  async function act(id: string, action: () => Promise<void>, message: string) {
    setBusy(id)
    try {
      await action()
      toast(message)
      await refresh()
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setBusy(null)
    }
  }

  function rejectListing(listing: AdminListing) {
    const reason = window.prompt('Reason for rejection (shown to the landlord):')
    if (reason === null) return
    void act(
      listing.id,
      () => setListingStatus(listing.id, 'rejected', reason.trim() || 'Does not meet our listing rules.'),
      'Listing rejected.'
    )
  }

  if (loading) return <PageLoader label="Loading admin tools…" />

  const visibleListings = listings.filter((listing) => {
    if (listingFilter === 'all') return true
    return listing.status === listingFilter
  })

  const openReports = reports.filter((report) => report.status === 'open')

  return (
    <div className="container-x py-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">Admin</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-green-950">Keep RentaMusha honest</h1>
          <p className="mt-1 text-sm text-muted">
            Approve listings, verify landlords and handle reports. Every action is protected by database rules.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-green-800 ring-1 ring-black/5">
          <ShieldCheck size={14} /> Admin access
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <CountCard label="Pending listings" value={counts.pending} icon={<HomeIcon size={16} />} />
        <CountCard label="New leads" value={counts.newLeads} icon={<PhoneCall size={16} />} />
        <CountCard label="Open reports" value={counts.openReports} icon={<Flag size={16} />} />
        <CountCard label="Landlords" value={counts.landlords} icon={<Users size={16} />} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { value: 'listings', label: 'Listings' },
          {
            value: 'leads',
            label: `Leads${counts.newLeads ? ` (${counts.newLeads})` : ''}`
          },
          { value: 'landlords', label: 'Landlords' },
          { value: 'reports', label: `Reports${openReports.length ? ` (${openReports.length})` : ''}` },
          { value: 'donations', label: 'Donations' }
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setTab(option.value as Tab)}
            className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
              tab === option.value ? 'bg-green-600 text-white' : 'bg-white text-green-900 ring-1 ring-black/5'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {tab === 'listings' && (
        <section className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              {(['pending', 'active', 'all'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setListingFilter(filter)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold capitalize transition ${
                    listingFilter === filter ? 'bg-green-900 text-white' : 'bg-sand text-green-900'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold text-muted">{visibleListings.length} shown</span>
          </div>

          {visibleListings.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="Nothing here" body="No listings match this filter right now." />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {visibleListings.map((listing) => (
                <div key={listing.id} className="card p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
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
                      <h3 className="mt-2 text-sm font-extrabold text-green-950">{listing.title}</h3>
                      <p className="mt-0.5 text-xs font-semibold text-muted">
                        {listing.suburb} · {money(listing.rent_usd)}/month · {listing.bedrooms} bed ·{' '}
                        {listing.bathrooms} bath
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Landlord: {listing.landlord?.full_name || 'Unknown'} ·{' '}
                        {listing.landlord?.phone || 'no phone'} · {timeAgo(listing.created_at)}
                      </p>
                      {listing.rejection_reason && (
                        <p className="mt-1 text-xs font-semibold text-red-700">
                          Reason: {listing.rejection_reason}
                        </p>
                      )}
                    </div>
                    <Link to={`/listing/${listing.id}`} className="btn-ghost btn-sm shrink-0">
                      <ExternalLink size={13} /> Open
                    </Link>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 border-t border-black/5 pt-3">
                    {listing.status !== 'active' && (
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        disabled={busy === listing.id}
                        onClick={() =>
                          void act(
                            listing.id,
                            () => setListingStatus(listing.id, 'active'),
                            'Listing approved and live.'
                          )
                        }
                      >
                        <CheckCircle2 size={13} /> Approve
                      </button>
                    )}
                    {listing.status === 'pending' && (
                      <button
                        type="button"
                        className="btn-outline btn-sm text-red-700"
                        disabled={busy === listing.id}
                        onClick={() => rejectListing(listing)}
                      >
                        <XCircle size={13} /> Reject
                      </button>
                    )}
                    {listing.status === 'active' && (
                      <button
                        type="button"
                        className="btn-outline btn-sm text-red-700"
                        disabled={busy === listing.id}
                        onClick={() => {
                          if (window.confirm('Suspend this listing? It will disappear from search.')) {
                            void act(
                              listing.id,
                              () => setListingStatus(listing.id, 'suspended'),
                              'Listing suspended.'
                            )
                          }
                        }}
                      >
                        <XCircle size={13} /> Suspend
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      disabled={busy === listing.id}
                      onClick={() =>
                        void act(
                          listing.id,
                          () => updateListing(listing.id, { verified: !listing.verified }),
                          listing.verified ? 'Verification removed.' : 'Listing marked verified.'
                        )
                      }
                    >
                      <BadgeCheck size={13} /> {listing.verified ? 'Unverify' : 'Verify'}
                    </button>
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      disabled={busy === listing.id}
                      onClick={() =>
                        void act(
                          listing.id,
                          () => updateListing(listing.id, { featured: !listing.featured }),
                          listing.featured ? 'Removed from featured.' : 'Added to featured.'
                        )
                      }
                    >
                      <Star size={13} /> {listing.featured ? 'Unfeature' : 'Feature'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'leads' && (
        <section className="mt-5 space-y-3">
          {leads.length === 0 ? (
            <EmptyState
              icon={<PhoneCall size={24} />}
              title="No call-back requests yet"
              body="Landlord requests submitted from the website will appear here."
            />
          ) : (
            leads.map((lead) => (
              <div key={lead.id} className="card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${leadStatusStyles[lead.status]}`}
                      >
                        {lead.status}
                      </span>
                      <span className="text-xs font-bold text-muted">{timeAgo(lead.created_at)}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-green-950">{lead.full_name}</h3>
                    <p className="mt-0.5 text-xs text-muted">
                      {lead.suburb || 'Suburb not given'} ·{' '}
                      {lead.properties
                        ? `${lead.properties} ${lead.properties === 1 ? 'property' : 'properties'}`
                        : 'Property count not given'}{' '}
                      · via {leadSourceLabel(lead.source)}
                    </p>
                    {lead.email && <p className="mt-0.5 text-xs text-muted">{lead.email}</p>}
                    {lead.message && (
                      <p className="mt-2 rounded-xl bg-sand px-3 py-2 text-xs leading-relaxed text-ink/80">
                        {lead.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a href={`tel:${lead.phone}`} className="btn-outline btn-sm">
                      <PhoneCall size={13} /> {lead.phone}
                    </a>
                    <a
                      href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-outline btn-sm"
                    >
                      <MessageCircle size={13} /> WhatsApp
                    </a>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-black/5 pt-3">
                  {(
                    [
                      { value: 'contacted', label: 'Mark contacted' },
                      { value: 'converted', label: 'Mark converted' },
                      { value: 'closed', label: 'Close lead' }
                    ] as const
                  ).map((option) =>
                    lead.status === option.value ? null : (
                      <button
                        key={option.value}
                        type="button"
                        className={
                          option.value === 'converted' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'
                        }
                        disabled={busy === lead.id}
                        onClick={() =>
                          void act(
                            lead.id,
                            () => setLandlordLeadStatus(lead.id, option.value),
                            `Lead marked ${option.value}.`
                          )
                        }
                      >
                        {busy === lead.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={13} />
                        )}
                        {option.label}
                      </button>
                    )
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'landlords' && (
        <section className="mt-5 space-y-3">
          <p className="rounded-xl bg-gold-50 px-4 py-3 text-xs font-semibold leading-relaxed text-gold-900">
            Before verifying a registered agent, confirm the written owner mandate. Remove the badge
            if ownership or authority cannot be shown.
          </p>
          {landlords.length === 0 ? (
            <EmptyState title="No landlords yet" body="Landlord accounts will appear here after sign-up." />
          ) : (
            landlords.map((landlord) => (
              <div key={landlord.id} className="card flex flex-wrap items-center gap-4 p-4">
                <Avatar name={landlord.full_name} src={landlord.avatar_url} size={48} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-extrabold text-green-950">{landlord.full_name}</p>
                    <VerifiedBadge verified={landlord.verified} small />
                    <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-extrabold capitalize text-green-900">
                      {landlord.account_type || 'owner'} · {landlord.role}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {landlord.phone || 'No phone'} · WhatsApp {landlord.whatsapp || '—'} · joined{' '}
                    {formatDate(landlord.created_at)}
                  </p>
                  {landlord.bio && <p className="mt-1 line-clamp-1 text-xs text-muted">{landlord.bio}</p>}
                </div>
                <button
                  type="button"
                  className={landlord.verified ? 'btn-outline btn-sm' : 'btn-primary btn-sm'}
                  disabled={busy === landlord.id}
                  onClick={() =>
                    void act(
                      landlord.id,
                      () => setLandlordVerified(landlord.id, !landlord.verified),
                      landlord.verified ? 'Verification removed.' : 'Landlord verified.'
                    )
                  }
                >
                  {busy === landlord.id ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <BadgeCheck size={13} />
                  )}
                  {landlord.verified ? 'Remove badge' : 'Verify landlord'}
                </button>
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'reports' && (
        <section className="mt-5 space-y-3">
          {reports.length === 0 ? (
            <EmptyState title="No reports" body="Nothing has been reported yet. That is a good sign." />
          ) : (
            reports.map((report) => (
              <div key={report.id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          report.status === 'open'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-green-50 text-green-700'
                        }`}
                      >
                        {report.status}
                      </span>
                      <span className="text-xs font-bold text-muted">{timeAgo(report.created_at)}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-green-950">{report.reason}</h3>
                    <p className="text-xs text-muted">
                      Listing: {report.listings?.title || report.listing_id}
                    </p>
                    {report.details && (
                      <p className="mt-2 rounded-xl bg-sand px-3 py-2 text-xs text-ink/80">{report.details}</p>
                    )}
                  </div>
                  {report.status === 'open' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        disabled={busy === report.id}
                        onClick={() =>
                          void act(report.id, () => setReportStatus(report.id, 'resolved'), 'Report resolved.')
                        }
                      >
                        <CheckCircle2 size={13} /> Resolve
                      </button>
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        disabled={busy === report.id}
                        onClick={() =>
                          void act(report.id, () => setReportStatus(report.id, 'dismissed'), 'Report dismissed.')
                        }
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'donations' && (
        <section className="mt-5 space-y-3">
          {donations.length === 0 ? (
            <EmptyState
              icon={<HandHeart size={24} />}
              title="No donations recorded"
              body="Donations submitted through the Support page will appear here."
            />
          ) : (
            donations.map((donation) => (
              <div key={donation.id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-green-950">
                      {donation.name || 'Anonymous'} · {donation.amount ? money(donation.amount) : 'amount not given'}
                    </p>
                    <p className="text-xs text-muted">
                      Ref: {donation.reference || '—'} · {timeAgo(donation.created_at)} · {donation.status}
                    </p>
                    {donation.message && (
                      <p className="mt-2 rounded-xl bg-sand px-3 py-2 text-xs text-ink/80">{donation.message}</p>
                    )}
                  </div>
                  {donation.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        disabled={busy === donation.id}
                        onClick={() =>
                          void act(
                            donation.id,
                            () => setDonationStatus(donation.id, 'confirmed'),
                            'Donation confirmed. Thank the supporter!'
                          )
                        }
                      >
                        <CheckCircle2 size={13} /> Confirm
                      </button>
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        disabled={busy === donation.id}
                        onClick={() =>
                          void act(
                            donation.id,
                            () => setDonationStatus(donation.id, 'declined'),
                            'Donation declined.'
                          )
                        }
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  )
}

function leadSourceLabel(source: string) {
  if (source === 'sell-your-home') return 'sell page'
  if (source === 'website') return 'website'
  return source
}

const leadStatusStyles: Record<LandlordLeadStatus, string> = {
  new: 'bg-gold-100 text-gold-800',
  contacted: 'bg-blue-50 text-blue-700',
  converted: 'bg-green-50 text-green-700',
  closed: 'bg-sand text-muted'
}

function CountCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-1.5 text-green-700">{icon}</div>
      <p className="mt-2 text-2xl font-extrabold tracking-tight text-green-950">{value}</p>
      <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">{label}</p>
    </div>
  )
}
