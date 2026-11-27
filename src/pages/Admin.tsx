import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  BadgeCheck,
  BellRing,
  CheckCircle2,
  ExternalLink,
  Flag,
  HandHeart,
  Home as HomeIcon,
  KeyRound,
  Loader2,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  XCircle
} from 'lucide-react'
import {
  fetchAdminActivity,
  fetchAdminCounts,
  fetchAdminLandlords,
  fetchAdminListings,
  fetchAgents,
  fetchDonations,
  fetchLandlordLeads,
  fetchReports,
  fetchTenantRecommendations,
  fetchUserFlags,
  setAgentStatus,
  setDonationStatus,
  setLandlordLeadStatus,
  setLandlordVerified,
  setListingStatus,
  setReportStatus,
  setTenantRecommendationStatus,
  setUserBan,
  setUserRole,
  updateListing
} from '../lib/api'
import {
  adminPasswordError,
  changeAdminPassword,
  isStarterPasswordActive,
  STARTER_SUPER_ADMIN_PASSWORD
} from '../lib/adminSetup'
import { formatDate, money, safeError, timeAgo } from '../lib/format'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import type {
  AdminActivity,
  AgentRecord,
  AgentStatus,
  Donation,
  LandlordLead,
  LandlordLeadStatus,
  Listing,
  Profile,
  Report,
  TenantRecommendation,
  TenantRecommendationStatus,
  UserFlag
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

type Tab =
  | 'overview'
  | 'listings'
  | 'leads'
  | 'agents'
  | 'recommendations'
  | 'landlords'
  | 'reports'
  | 'donations'

export function AdminPage() {
  const toast = useToast()
  const { profile } = useAuth()
  const [tab, setTab] = useState<Tab>('overview')
  const [listingFilter, setListingFilter] = useState<'pending' | 'active' | 'all'>('pending')
  const [agentFilter, setAgentFilter] = useState<'pending' | 'all'>('pending')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)
  const [starterPasswordActive, setStarterPasswordActive] = useState(isStarterPasswordActive())
  const [listings, setListings] = useState<AdminListing[]>([])
  const [leads, setLeads] = useState<LandlordLead[]>([])
  const [agents, setAgents] = useState<AgentRecord[]>([])
  const [landlords, setLandlords] = useState<Profile[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [recommendations, setRecommendations] = useState<TenantRecommendation[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [activity, setActivity] = useState<AdminActivity[]>([])
  const [flags, setFlags] = useState<UserFlag[]>([])
  const [counts, setCounts] = useState({
    pending: 0,
    openReports: 0,
    landlords: 0,
    newLeads: 0,
    pendingAgents: 0,
    newRecommendations: 0
  })

  async function loadAll() {
    const [
      listingRows,
      leadRows,
      agentRows,
      landlordRows,
      reportRows,
      recommendationRows,
      donationRows,
      countRows,
      activityRows,
      flagRows
    ] = await Promise.all([
      fetchAdminListings(),
      fetchLandlordLeads(),
      fetchAgents(),
      fetchAdminLandlords(),
      fetchReports(),
      fetchTenantRecommendations(),
      fetchDonations(),
      fetchAdminCounts(),
      fetchAdminActivity(),
      fetchUserFlags()
    ])
    setListings(listingRows as AdminListing[])
    setLeads(leadRows)
    setAgents(agentRows)
    setLandlords(landlordRows)
    setReports(reportRows)
    setRecommendations(recommendationRows)
    setDonations(donationRows)
    setCounts(countRows)
    setActivity(activityRows)
    setFlags(flagRows)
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

  async function savePassword(event: React.FormEvent) {
    event.preventDefault()
    setPasswordError('')
    const problem = adminPasswordError(newPassword)
    if (problem) {
      setPasswordError(problem)
      return
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('The two passwords do not match.')
      return
    }
    setChangingPassword(true)
    try {
      await changeAdminPassword(newPassword)
      setStarterPasswordActive(false)
      setNewPassword('')
      setConfirmNewPassword('')
      toast('Password changed. Use it next time you log in.')
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setChangingPassword(false)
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

  function verifyAgent(agent: AgentRecord) {
    const ok = window.confirm(
      `Have you seen and checked the written owner mandate for ${agent.full_name}?`
    )
    if (!ok) return
    void act(
      agent.id,
      () => setAgentStatus(agent.id, 'verified'),
      'Agent verified. Tenants can now see the owner link.'
    )
  }

  function rejectAgent(agent: AgentRecord) {
    const ok = window.confirm(`Reject the agent record for ${agent.full_name}?`)
    if (!ok) return
    void act(agent.id, () => setAgentStatus(agent.id, 'rejected'), 'Agent record rejected.')
  }

  function changeRole(profile: Profile) {
    const role = window.prompt('New role: tenant, landlord, agent or admin', profile.role)
    if (!role) return
    if (!['tenant', 'landlord', 'agent', 'admin'].includes(role)) {
      toast('Use tenant, landlord, agent or admin.', 'error')
      return
    }
    void act(
      profile.id,
      () => setUserRole(profile.id, role as 'tenant' | 'landlord' | 'agent' | 'admin'),
      'Role updated.'
    )
  }

  function toggleBan(profile: Profile) {
    const flag = flags.find((item) => item.user_id === profile.id)
    const banned = !flag?.banned
    const reason = banned
      ? window.prompt('Reason for ban (kept in the private audit log):') || 'Moderation action'
      : ''
    if (banned && reason === null) return
    void act(
      profile.id,
      () => setUserBan(profile.id, banned, reason),
      banned ? 'User banned.' : 'Ban removed.'
    )
  }

  if (loading) return <PageLoader label="Loading admin tools…" />

  const visibleListings = listings.filter((listing) => {
    if (listingFilter === 'all') return true
    return listing.status === listingFilter
  })

  const openReports = reports.filter((report) => report.status === 'open')
  const visibleAgents = agentFilter === 'pending' ? agents.filter((agent) => agent.status === 'pending') : agents

  return (
    <div className="container-x py-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">Admin</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-green-950">Keep RentaMusha honest</h1>
          <p className="mt-1 text-sm text-muted">
            Approve listings, check agent mandates, work leads and handle reports. Every action is
          protected by database rules.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-green-800 ring-1 ring-black/5">
          <ShieldCheck size={14} /> {profile?.is_super_admin ? 'Super admin access' : 'Admin access'}
        </span>
      </div>

      {profile?.is_super_admin && (
        <section
          className={`mt-5 rounded-2xl p-4 sm:p-5 ${
            starterPasswordActive
              ? 'bg-gold-50 ring-2 ring-gold-400'
              : 'bg-white ring-1 ring-black/5'
          }`}
        >
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green-900 text-gold-300">
              <KeyRound size={18} />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-green-950">
                {starterPasswordActive ? 'Change your starter password now' : 'Change super admin password'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {starterPasswordActive ? (
                  <>
                    This account was created with the temporary password{' '}
                    <strong>{STARTER_SUPER_ADMIN_PASSWORD}</strong>. Replace it before you continue.
                    Use at least 8 characters with a letter and a number.
                  </>
                ) : (
                  'Choose a strong password. You will need it the next time you log in at /#/login.'
                )}
              </p>
            </div>
          </div>
          <form onSubmit={savePassword} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="block">
              <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-green-900">
                New password
              </span>
              <input
                className="w-full rounded-xl border border-green-900/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-green-900">
                Confirm password
              </span>
              <input
                className="w-full rounded-xl border border-green-900/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600"
                type="password"
                value={confirmNewPassword}
                onChange={(event) => setConfirmNewPassword(event.target.value)}
                placeholder="Repeat the new password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            <button className="btn-primary" disabled={changingPassword}>
              {changingPassword ? 'Saving…' : 'Change super admin password'}
            </button>
          </form>
          {passwordError && (
            <p className="mt-2 text-xs font-bold text-red-700">{passwordError}</p>
          )}
        </section>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <CountCard label="Pending listings" value={counts.pending} icon={<HomeIcon size={16} />} />
        <CountCard label="New leads" value={counts.newLeads} icon={<PhoneCall size={16} />} />
        <CountCard label="Pending agents" value={counts.pendingAgents} icon={<BadgeCheck size={16} />} />
        <CountCard label="Tenant refs" value={counts.newRecommendations} icon={<Users size={16} />} />
        <CountCard label="Open reports" value={counts.openReports} icon={<Flag size={16} />} />
        <CountCard label="Landlords" value={counts.landlords} icon={<Users size={16} />} />
      </div>

      <div className="mt-5 rounded-2xl bg-green-950 p-4 text-white sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-extrabold">
            <BellRing size={17} className="text-gold-300" /> Needs attention
          </div>
          <button type="button" onClick={() => void refresh()} className="btn-gold btn-sm">
            Refresh numbers
          </button>
        </div>
        <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-5">
          <button
            type="button"
            onClick={() => setTab('listings')}
            className="rounded-xl bg-white/5 px-3 py-2 text-left ring-1 ring-white/10 hover:bg-white/10"
          >
            <strong>{counts.pending}</strong> listings waiting for review
          </button>
          <button
            type="button"
            onClick={() => setTab('agents')}
            className="rounded-xl bg-white/5 px-3 py-2 text-left ring-1 ring-white/10 hover:bg-white/10"
          >
            <strong>{counts.pendingAgents}</strong> agent mandates to check
          </button>
          <button
            type="button"
            onClick={() => setTab('leads')}
            className="rounded-xl bg-white/5 px-3 py-2 text-left ring-1 ring-white/10 hover:bg-white/10"
          >
            <strong>{counts.newLeads}</strong> new landlord leads
          </button>
          <button
            type="button"
            onClick={() => setTab('recommendations')}
            className="rounded-xl bg-white/5 px-3 py-2 text-left ring-1 ring-white/10 hover:bg-white/10"
          >
            <strong>{counts.newRecommendations}</strong> tenant recommendations to review
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            className="rounded-xl bg-white/5 px-3 py-2 text-left ring-1 ring-white/10 hover:bg-white/10"
          >
            <strong>{counts.openReports}</strong> open reports
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { value: 'overview', label: 'Overview' },
          { value: 'listings', label: 'Listings' },
          {
            value: 'leads',
            label: `Leads${counts.newLeads ? ` (${counts.newLeads})` : ''}`
          },
          {
            value: 'agents',
            label: `Agents${counts.pendingAgents ? ` (${counts.pendingAgents})` : ''}`
          },
          {
            value: 'recommendations',
            label: `Tenant refs${counts.newRecommendations ? ` (${counts.newRecommendations})` : ''}`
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

      {tab === 'overview' && (
        <section className="mt-5 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="card p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <Activity size={17} /> Live activity
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Changes to listings, profiles, agents, leads, reports and donations appear here.
            </p>
            {activity.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={<Activity size={24} />}
                  title="No activity yet"
                  body="Admin activity will appear as people use the site."
                />
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                {activity.slice(0, 12).map((item) => (
                  <div key={item.id} className="flex items-start gap-2 rounded-xl bg-sand/70 px-3 py-2">
                    <TrendingUp size={13} className="mt-0.5 shrink-0 text-green-700" />
                    <div className="min-w-0 text-xs">
                      <p className="font-bold text-green-950">
                        {item.action} {item.table_name.replaceAll('_', ' ')}
                      </p>
                      <p className="truncate text-muted">{item.summary || 'Record updated'}</p>
                    </div>
                    <span className="ml-auto shrink-0 text-[10px] text-muted">{timeAgo(item.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <ShieldCheck size={17} /> Your control room
            </div>
            <div className="mt-4 space-y-3 text-xs leading-relaxed text-ink/75">
              <p>
                <strong className="text-green-950">Supabase is the backend.</strong> Auth, the
                database, files and admin rules live in the private Supabase project. The website
                only holds the public anon key.
              </p>
              <p>
                <strong className="text-green-950">RLS is always on.</strong> Landlords edit only
                their own listings. Users read only their own chats. Admin actions require an admin
                profile.
              </p>
              <p>
                <strong className="text-green-950">No hidden keys on site.</strong> The service
                role key and the Android signing keystore stay outside the repository.
              </p>
              <p>
                <strong className="text-green-950">Hosting.</strong> This build can go to GitHub
                Cloudflare Pages or any static HTTPS host. When you move to a custom domain, keep HTTPS and update
                the Supabase redirect URLs.
              </p>
            </div>
            <div className="mt-4 rounded-xl bg-green-50 px-3 py-2 text-[11px] font-semibold text-green-900">
              Before launch: change the admin password, back up the keystore, and confirm the
              Supabase redirect allowlist.
            </div>
          </div>
        </section>
      )}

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

      {tab === 'agents' && (
        <section className="mt-5 space-y-3">
          <p className="rounded-xl bg-gold-50 px-4 py-3 text-xs font-semibold leading-relaxed text-gold-900">
            Do not verify an agent until you have seen the written owner mandate. Verification means
            authority to let was checked, not that a particular house is available.
          </p>
          <div className="flex gap-2">
            {(['pending', 'all'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setAgentFilter(filter)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold capitalize transition ${
                  agentFilter === filter ? 'bg-green-900 text-white' : 'bg-sand text-green-900'
                }`}
              >
                {filter === 'pending' ? 'Pending review' : 'All agents'}
              </button>
            ))}
          </div>

          {visibleAgents.length === 0 ? (
            <EmptyState
              icon={<BadgeCheck size={24} />}
              title="No agent records"
              body="Registrations from /#/agents will appear here for review."
            />
          ) : (
            visibleAgents.map((agent) => (
              <div key={agent.id} className="card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${agentStatusStyles[agent.status]}`}
                      >
                        {agent.status}
                      </span>
                      <span className="rounded-full bg-sand px-2.5 py-1 font-mono text-[10px] font-extrabold text-green-900">
                        {agent.verification_code}
                      </span>
                      <span className="text-xs font-bold text-muted">{timeAgo(agent.created_at)}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-green-950">{agent.full_name}</h3>
                    <p className="mt-0.5 text-xs text-muted">
                      {agent.agency_name || 'Independent agent'} · {agent.phone} · WhatsApp{' '}
                      {agent.whatsapp || 'not given'}
                    </p>
                    <div className="mt-2 rounded-xl bg-sand px-3 py-2 text-xs leading-relaxed text-ink/80">
                      <p>
                        <strong>Owner:</strong> {agent.landlord_name} ·{' '}
                        {agent.landlord_phone || 'no owner phone given'}
                      </p>
                      <p>
                        <strong>Property:</strong> {agent.property_suburb || 'suburb not given'} ·{' '}
                        {agent.property_address || 'address not given'}
                      </p>
                      <p>
                        <strong>Mandate:</strong> {agent.mandate_reference || 'reference not given'}
                      </p>
                      {agent.message && <p className="mt-1">{agent.message}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a href={`tel:${agent.phone}`} className="btn-outline btn-sm">
                      <PhoneCall size={13} /> Call
                    </a>
                    <a
                      href={`https://wa.me/${agent.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-outline btn-sm"
                    >
                      <MessageCircle size={13} /> WhatsApp
                    </a>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-black/5 pt-3">
                  {agent.status !== 'verified' && (
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      disabled={busy === agent.id}
                      onClick={() => verifyAgent(agent)}
                    >
                      <CheckCircle2 size={13} /> Verify after mandate check
                    </button>
                  )}
                  {agent.status !== 'rejected' && (
                    <button
                      type="button"
                      className="btn-outline btn-sm text-red-700"
                      disabled={busy === agent.id}
                      onClick={() => rejectAgent(agent)}
                    >
                      Reject
                    </button>
                  )}
                  {agent.status !== 'pending' && (
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      disabled={busy === agent.id}
                      onClick={() =>
                        void act(agent.id, () => setAgentStatus(agent.id, 'pending'), 'Moved back to pending.')
                      }
                    >
                      Mark pending
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'recommendations' && (
        <section className="mt-5 space-y-3">
          <p className="rounded-xl bg-gold-50 px-4 py-3 text-xs font-semibold leading-relaxed text-gold-900">
            These are private neighbour recommendations. Contact the recommender or the tenant
            directly. A reference never becomes a public review.
          </p>

          {recommendations.length === 0 ? (
            <EmptyState
              icon={<Users size={24} />}
              title="No tenant recommendations yet"
              body="Private referrals from /#/recommend-tenant will appear here."
            />
          ) : (
            recommendations.map((item) => (
              <div key={item.id} className="card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${recommendationStatusStyles[item.status]}`}
                      >
                        {item.status}
                      </span>
                      <span className="rounded-full bg-sand px-2.5 py-1 font-mono text-[10px] font-extrabold text-green-900">
                        {item.reference_code}
                      </span>
                      <span className="text-xs font-bold text-muted">{timeAgo(item.created_at)}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-green-950">
                      {item.tenant_name}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.neighbourhood} · {item.tenant_phone} ·{' '}
                      {item.tenant_email || 'no tenant email'}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Recommended by {item.recommender_name} · {item.recommender_phone} ·{' '}
                      {item.recommender_email || 'no recommender email'}
                    </p>
                    <div className="mt-2 rounded-xl bg-sand px-3 py-2 text-xs leading-relaxed text-ink/80">
                      <p>
                        <strong>Needed:</strong>{' '}
                        {[
                          item.bedrooms ? `${item.bedrooms} bed` : '',
                          item.budget_usd != null ? `${money(item.budget_usd)}/month` : '',
                          item.move_in || ''
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'not specified'}
                      </p>
                      {item.relationship && (
                        <p>
                          <strong>Relationship:</strong> {item.relationship}
                        </p>
                      )}
                      <p className="mt-1">{item.reason}</p>
                    </div>
                    {(item.landlord_name || item.listing_id) && (
                      <p className="mt-1 text-xs font-semibold text-muted">
                        For {item.landlord_name || 'a RentaMusha owner'}
                        {item.listing_id ? ` · listing ${item.listing_id}` : ''}
                      </p>
                    )}
                    <p className="mt-1 text-[10px] font-bold text-green-700">
                      Consent confirmed by recommender
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a href={`tel:${item.tenant_phone}`} className="btn-outline btn-sm">
                      <PhoneCall size={13} /> Tenant
                    </a>
                    <a href={`tel:${item.recommender_phone}`} className="btn-outline btn-sm">
                      <PhoneCall size={13} /> Recommender
                    </a>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-black/5 pt-3">
                  {(
                    [
                      { value: 'contacted', label: 'Mark contacted' },
                      { value: 'shared', label: 'Mark shared with landlord' },
                      { value: 'closed', label: 'Close' }
                    ] as const
                  ).map((option) =>
                    item.status === option.value ? null : (
                      <button
                        key={option.value}
                        type="button"
                        className="btn-outline btn-sm"
                        disabled={busy === item.id}
                        onClick={() =>
                          void act(
                            item.id,
                            () =>
                              setTenantRecommendationStatus(
                                item.id,
                                option.value as TenantRecommendationStatus
                              ),
                            `Recommendation marked ${option.value}.`
                          )
                        }
                      >
                        <CheckCircle2 size={13} /> {option.label}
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
                    {landlord.is_super_admin && (
                      <span className="rounded-full bg-green-900 px-2 py-0.5 text-[10px] font-extrabold text-gold-300">
                        Super admin
                      </span>
                    )}
                    <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-extrabold capitalize text-green-900">
                      {landlord.account_type || 'owner'} · {landlord.role}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {landlord.phone || 'No phone'} · WhatsApp {landlord.whatsapp || 'not given'} · joined{' '}
                    {formatDate(landlord.created_at)}
                  </p>
                  {flags.find((item) => item.user_id === landlord.id)?.banned && (
                    <p className="mt-1 text-[11px] font-bold text-red-700">Banned account</p>
                  )}
                  {landlord.bio && <p className="mt-1 line-clamp-1 text-xs text-muted">{landlord.bio}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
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
                  {landlord.is_super_admin ? (
                    <span className="self-center text-[11px] font-bold text-muted">Protected account</span>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        disabled={busy === landlord.id}
                        onClick={() => changeRole(landlord)}
                      >
                        Change role
                      </button>
                      <button
                        type="button"
                        className={
                          flags.find((item) => item.user_id === landlord.id)?.banned
                            ? 'btn-primary btn-sm'
                            : 'btn-outline btn-sm text-red-700'
                        }
                        disabled={busy === landlord.id}
                        onClick={() => toggleBan(landlord)}
                      >
                        {flags.find((item) => item.user_id === landlord.id)?.banned
                          ? 'Unban'
                          : 'Ban'}
                      </button>
                    </>
                  )}
                </div>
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
              body="Support records added by the team will appear here."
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
                      Ref: {donation.reference || 'not given'} · {timeAgo(donation.created_at)} ·{' '}
                      {donation.status}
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

const agentStatusStyles: Record<AgentStatus, string> = {
  pending: 'bg-gold-100 text-gold-800',
  verified: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700'
}

const leadStatusStyles: Record<LandlordLeadStatus, string> = {
  new: 'bg-gold-100 text-gold-800',
  contacted: 'bg-blue-50 text-blue-700',
  converted: 'bg-green-50 text-green-700',
  closed: 'bg-sand text-muted'
}

const recommendationStatusStyles: Record<TenantRecommendationStatus, string> = {
  new: 'bg-gold-100 text-gold-800',
  contacted: 'bg-blue-50 text-blue-700',
  shared: 'bg-green-50 text-green-700',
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
