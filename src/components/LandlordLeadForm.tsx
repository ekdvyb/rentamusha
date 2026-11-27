import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageCircle,
  PhoneCall,
  ShieldCheck
} from 'lucide-react'
import { submitLandlordLead } from '../lib/api'
import { HARARE_SUBURBS, SITE } from '../lib/content'
import { safeError } from '../lib/format'
import { isSupabaseConfigured } from '../lib/supabase'
import { useToast } from '../lib/toast'
import { Field, inputClass } from './ui'

const PROPERTY_COUNTS = [
  { value: '1', label: '1 property' },
  { value: '2', label: '2 properties' },
  { value: '5', label: '3–5 properties' },
  { value: '10', label: '6–10 properties' },
  { value: '20', label: 'More than 10' }
]

export function LandlordLeadForm({ id = 'callback' }: { id?: string }) {
  const toast = useToast()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [suburb, setSuburb] = useState('')
  const [otherSuburb, setOtherSuburb] = useState('')
  const [properties, setProperties] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const firstName = fullName.trim().split(' ')[0] || 'there'

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (website) {
      // Honeypot: quietly accept without writing to the database.
      setDone(true)
      return
    }
    if (fullName.trim().length < 2) {
      toast('Please enter your full name.', 'error')
      return
    }
    if (phone.replace(/\D/g, '').length < 7) {
      toast('Please enter a phone number we can reach you on.', 'error')
      return
    }
    setBusy(true)
    try {
      await submitLandlordLead({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        suburb: suburb === 'Other' ? otherSuburb.trim() : suburb,
        properties: properties ? Number(properties) : null,
        message: message.trim()
      })
      setDone(true)
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div
        id={id}
        className="rounded-[1.75rem] bg-white p-6 text-center shadow-lift ring-1 ring-black/5 sm:p-8"
      >
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-700">
          <CheckCircle2 size={28} />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-green-950">
          Thank you, {firstName}. We have your details.
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
          We will call or WhatsApp you within one working day to help you list your property. In the
          meantime, you can create your free landlord account and add the property yourself.
        </p>
        <div className="mt-5 grid gap-2">
          <Link to="/login?mode=signup&role=landlord" className="btn-primary w-full">
            Create a free landlord account <ArrowRight size={15} />
          </Link>
          <a
            href={`https://wa.me/${SITE.founder.whatsapp}?text=${encodeURIComponent(
              'Hi, I would like to list my property on RentaMusha.'
            )}`}
            target="_blank"
            rel="noreferrer"
            className="btn-outline w-full"
          >
            <MessageCircle size={16} /> WhatsApp us now
          </a>
        </div>
        <button
          type="button"
          className="mt-4 text-xs font-bold text-green-700 hover:underline"
          onClick={() => {
            setDone(false)
            setFullName('')
            setPhone('')
            setEmail('')
            setSuburb('')
            setProperties('')
            setMessage('')
          }}
        >
          Send another request
        </button>
      </div>
    )
  }

  return (
    <div
      id={id}
      className="rounded-[1.75rem] bg-white p-5 shadow-lift ring-1 ring-black/5 sm:p-7"
    >
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-green-50 text-green-700">
          <PhoneCall size={20} />
        </div>
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-green-950">
            Prefer to talk first?
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Leave your number and we will help you list your house, usually within one working
            day. No obligation.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5 space-y-3.5">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Full name" required>
            <input
              className={inputClass}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="e.g. Tapiwa Moyo"
              autoComplete="name"
              maxLength={120}
              required
            />
          </Field>
          <Field label="Phone / WhatsApp" required>
            <input
              className={inputClass}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+263 77 123 4567"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              required
            />
          </Field>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Property suburb">
            <select
              className={inputClass}
              value={suburb}
              onChange={(event) => setSuburb(event.target.value)}
            >
              <option value="">Choose a suburb…</option>
              {HARARE_SUBURBS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
              <option value="Other">Other / outside Harare</option>
            </select>
            {suburb === 'Other' && (
              <input
                className={`${inputClass} mt-2`}
                value={otherSuburb}
                onChange={(event) => setOtherSuburb(event.target.value)}
                placeholder="Type your area"
                maxLength={120}
                required
              />
            )}
          </Field>
          <Field label="How many properties?">
            <select
              className={inputClass}
              value={properties}
              onChange={(event) => setProperties(event.target.value)}
            >
              <option value="">Not sure yet</option>
              {PROPERTY_COUNTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Email" hint="Optional. For a written summary.">
          <input
            className={inputClass}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={200}
          />
        </Field>

        <Field label="Anything we should know?" hint="Optional. Condition, availability, questions.">
          <textarea
            className={inputClass}
            rows={2}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="e.g. 3-bed house in Avondale, available from December."
            maxLength={1000}
          />
        </Field>

        <label className="hidden" aria-hidden>
          Website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </label>

        <button type="submit" className="btn-primary w-full" disabled={busy || !isSupabaseConfigured}>
          {busy ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Sending…
            </>
          ) : (
            <>
              Request a call back <ArrowRight size={15} />
            </>
          )}
        </button>

        {!isSupabaseConfigured && (
          <p className="rounded-xl bg-gold-50 px-3 py-2 text-xs font-semibold text-gold-900">
            Online requests are not connected yet. WhatsApp{' '}
            <a
              className="underline"
              href={`https://wa.me/${SITE.founder.whatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              {SITE.founder.phone}
            </a>{' '}
            and we will help you directly.
          </p>
        )}

        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
          <ShieldCheck size={13} className="mt-0.5 shrink-0 text-green-600" />
          We only use these details to contact you about listing your property. No spam, no selling
          your data.
        </p>
      </form>
    </div>
  )
}
