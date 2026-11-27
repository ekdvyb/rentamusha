import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Loader2, MessageCircle, ShieldCheck } from 'lucide-react'
import { CopyButton, Field, inputClass } from '../components/ui'
import { fetchListings, submitTenantRecommendation } from '../lib/api'
import { SITE } from '../lib/content'
import { safeError } from '../lib/format'
import { isSupabaseConfigured } from '../lib/supabase'
import { useToast } from '../lib/toast'
import type { ListingPublic } from '../lib/types'

const BEDROOM_OPTIONS = ['1', '2', '3', '4', '5+']

const rules = [
  'Only recommend someone you know, and only with their permission.',
  'A recommendation is private. It is never shown as a public review.',
  'No viewing fees, no paid WhatsApp groups and no money before a viewing.'
]

export function RecommendTenantPage() {
  const toast = useToast()
  const [listings, setListings] = useState<ListingPublic[]>([])
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [reference, setReference] = useState('')
  const [form, setForm] = useState({
    recommenderName: '',
    recommenderPhone: '',
    recommenderEmail: '',
    neighbourhood: '',
    tenantName: '',
    tenantPhone: '',
    tenantEmail: '',
    budgetUsd: '',
    bedrooms: '',
    moveIn: '',
    relationship: '',
    reason: '',
    listingId: '',
    landlordName: ''
  })

  useEffect(() => {
    fetchListings({}, 100)
      .then((result) => setListings(result.listings))
      .catch(() => undefined)
  }, [])

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!consent) {
      toast('Confirm that the tenant agreed to share these details.', 'error')
      return
    }
    setBusy(true)
    try {
      const code = await submitTenantRecommendation({
        recommenderName: form.recommenderName,
        recommenderPhone: form.recommenderPhone,
        recommenderEmail: form.recommenderEmail,
        neighbourhood: form.neighbourhood,
        tenantName: form.tenantName,
        tenantPhone: form.tenantPhone,
        tenantEmail: form.tenantEmail,
        budgetUsd: form.budgetUsd ? Number(form.budgetUsd) : null,
        bedrooms: form.bedrooms ? Number(form.bedrooms.replace('+', '')) : null,
        moveIn: form.moveIn,
        relationship: form.relationship,
        reason: form.reason,
        listingId: form.listingId || null,
        landlordName: form.landlordName,
        consent
      })
      setReference(code)
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-green-950 text-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="container-x relative py-12 lg:py-16">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-300">
            Neighbour recommendations
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-[1.05] sm:text-5xl">
            Know a good tenant? Recommend them.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
            If someone in your neighbourhood is looking for a home, you can vouch for them privately.
            The landlord or our team can follow it up. Nothing is published publicly.
          </p>
          <div className="mt-6 grid gap-2 sm:grid-cols-3">
            {rules.map((rule) => (
              <p key={rule} className="flex items-start gap-2 text-xs font-semibold text-white/75">
                <ShieldCheck size={14} className="mt-0.5 shrink-0 text-gold-300" /> {rule}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-10 lg:py-14">
        {reference ? (
          <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 text-center shadow-lift ring-1 ring-black/5 sm:p-9">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-700">
              <CheckCircle2 size={28} />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-green-950">Recommendation received.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              Give this reference to the landlord or keep it for follow-up. The details stay private
              and only the relevant landlord or our admin team can see them.
            </p>
            <div className="mx-auto mt-5 flex max-w-sm items-center justify-between gap-3 rounded-2xl bg-green-950 px-4 py-3 text-white">
              <div className="text-left">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-gold-300">
                  Reference
                </p>
                <p className="mt-0.5 font-mono text-lg font-extrabold tracking-widest">{reference}</p>
              </div>
              <CopyButton value={reference} label="Copy" />
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Link to="/search" className="btn-primary btn-sm">
                Browse homes <ArrowRight size={14} />
              </Link>
              <Link to="/safety" className="btn-outline btn-sm">
                Safety guide
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mx-auto max-w-3xl space-y-5 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-black/5 sm:p-7">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
                About you
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Field label="Your full name" required>
                  <input
                    className={inputClass}
                    value={form.recommenderName}
                    onChange={(event) => update('recommenderName', event.target.value)}
                    placeholder="e.g. Tapiwa Moyo"
                    maxLength={120}
                    required
                  />
                </Field>
                <Field label="Your phone" required>
                  <input
                    className={inputClass}
                    value={form.recommenderPhone}
                    onChange={(event) => update('recommenderPhone', event.target.value)}
                    placeholder="+263 77 123 4567"
                    inputMode="tel"
                    maxLength={32}
                    required
                  />
                </Field>
                <Field label="Your email" hint="Optional.">
                  <input
                    className={inputClass}
                    type="email"
                    value={form.recommenderEmail}
                    onChange={(event) => update('recommenderEmail', event.target.value)}
                    placeholder="you@example.com"
                    maxLength={200}
                  />
                </Field>
                <Field label="Neighbourhood or suburb" required hint="Type your area, even if it is not on our list.">
                  <input
                    className={inputClass}
                    value={form.neighbourhood}
                    onChange={(event) => update('neighbourhood', event.target.value)}
                    placeholder="e.g. Avondale or another area"
                    maxLength={120}
                    required
                  />
                </Field>
              </div>
            </div>

            <div className="border-t border-black/5 pt-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
                About the tenant
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Field label="Tenant's full name" required>
                  <input
                    className={inputClass}
                    value={form.tenantName}
                    onChange={(event) => update('tenantName', event.target.value)}
                    placeholder="Full name"
                    maxLength={120}
                    required
                  />
                </Field>
                <Field label="Tenant's phone" required hint="Only the landlord and our team see this.">
                  <input
                    className={inputClass}
                    value={form.tenantPhone}
                    onChange={(event) => update('tenantPhone', event.target.value)}
                    placeholder="+263 77 000 0000"
                    inputMode="tel"
                    maxLength={32}
                    required
                  />
                </Field>
                <Field label="Tenant's email" hint="Optional.">
                  <input
                    className={inputClass}
                    type="email"
                    value={form.tenantEmail}
                    onChange={(event) => update('tenantEmail', event.target.value)}
                    placeholder="tenant@example.com"
                    maxLength={200}
                  />
                </Field>
                <Field label="How do you know them?">
                  <input
                    className={inputClass}
                    value={form.relationship}
                    onChange={(event) => update('relationship', event.target.value)}
                    placeholder="e.g. neighbour for three years"
                    maxLength={120}
                  />
                </Field>
                <Field label="Monthly budget (USD)" hint="Optional.">
                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    value={form.budgetUsd}
                    onChange={(event) => update('budgetUsd', event.target.value)}
                    placeholder="e.g. 600"
                  />
                </Field>
                <Field label="Bedrooms needed">
                  <select
                    className={inputClass}
                    value={form.bedrooms}
                    onChange={(event) => update('bedrooms', event.target.value)}
                  >
                    <option value="">Any</option>
                    {BEDROOM_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="When do they want to move?">
                  <input
                    className={inputClass}
                    value={form.moveIn}
                    onChange={(event) => update('moveIn', event.target.value)}
                    placeholder="e.g. December 2026 or immediately"
                    maxLength={60}
                  />
                </Field>
              </div>
              <div className="mt-4">
                <Field
                  label="Why do you recommend them?"
                  hint="A few sentences about reliability, payment habits or how you know them."
                  required
                >
                  <textarea
                    className={inputClass}
                    rows={4}
                    value={form.reason}
                    onChange={(event) => update('reason', event.target.value)}
                    placeholder="Tell the landlord why this person would be a good tenant."
                    minLength={10}
                    maxLength={1000}
                    required
                  />
                </Field>
              </div>
            </div>

            <div className="border-t border-black/5 pt-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
                Which home?
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Field label="Listing on RentaMusha" hint="Optional. Choose a home if you found one here.">
                  <select
                    className={inputClass}
                    value={form.listingId}
                    onChange={(event) => update('listingId', event.target.value)}
                  >
                    <option value="">Not sure yet</option>
                    {listings.map((listing) => (
                      <option key={listing.id} value={listing.id}>
                        {listing.title} · {listing.suburb}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Owner or landlord name" hint="Optional if you do not have a listing link.">
                  <input
                    className={inputClass}
                    value={form.landlordName}
                    onChange={(event) => update('landlordName', event.target.value)}
                    placeholder="Name of the owner"
                    maxLength={120}
                  />
                </Field>
              </div>
            </div>

            <label className="flex items-start gap-2.5 rounded-2xl bg-green-50 p-4 text-xs font-semibold leading-relaxed text-green-900">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-green-900/20 text-green-700 focus:ring-green-600"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                required
              />
              I have this person's permission to share their name, phone and details with the
              landlord and the RentaMusha team.
            </label>

            <button type="submit" className="btn-primary w-full" disabled={busy || !isSupabaseConfigured}>
              {busy ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Sending…
                </>
              ) : (
                <>
                  Send recommendation <ArrowRight size={15} />
                </>
              )}
            </button>

            {!isSupabaseConfigured && (
              <p className="rounded-xl bg-gold-50 px-3 py-2 text-xs font-semibold text-gold-900">
                Recommendations are not connected yet. WhatsApp{' '}
                <a className="underline" href={`https://wa.me/${SITE.founder.whatsapp}`}>
                  {SITE.founder.phone}
                </a>{' '}
                and we will record it for you.
              </p>
            )}

            <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
              <MessageCircle size={13} className="mt-0.5 shrink-0 text-green-600" />
              Recommendations are not public testimonials. They are private leads for the landlord
              and our moderation team.
            </p>
          </form>
        )}
      </section>
    </div>
  )
}
