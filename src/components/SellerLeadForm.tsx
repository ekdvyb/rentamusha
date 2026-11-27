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

const TIMELINES = [
  { value: 'now', label: 'Ready to sell now' },
  { value: '3-months', label: 'In the next 3 months' },
  { value: '6-months', label: 'In 3 to 6 months' },
  { value: 'exploring', label: 'Just exploring prices' }
]

export function SellerLeadForm({ id = 'seller-callback' }: { id?: string }) {
  const toast = useToast()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [suburb, setSuburb] = useState('')
  const [otherSuburb, setOtherSuburb] = useState('')
  const [askingPrice, setAskingPrice] = useState('')
  const [timeline, setTimeline] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const firstName = fullName.trim().split(' ')[0] || 'there'

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (website) {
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
      const extra = [
        askingPrice ? `Asking price: $${askingPrice}` : '',
        timeline ? `Timeline: ${TIMELINES.find((item) => item.value === timeline)?.label}` : '',
        message.trim()
      ]
        .filter(Boolean)
        .join('. ')
      await submitLandlordLead({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        suburb: suburb === 'Other' ? otherSuburb.trim() : suburb,
        message: extra,
        source: 'sell-your-home'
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
        className="rounded-2xl bg-white p-6 shadow-lift ring-1 ring-black/5 sm:p-8"
      >
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-green-50 text-green-700">
          <CheckCircle2 size={26} />
        </div>
        <h2 className="mt-4 font-display text-2xl font-semibold text-green-950">
          Got it, {firstName}.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          We will call or WhatsApp you within one working day. The for-sale section is still being
          built, so this is a registration of interest, not a live listing yet.
        </p>
        <div className="mt-5 grid gap-2">
          <a
            href={`https://wa.me/${SITE.founder.whatsapp}?text=${encodeURIComponent(
              'Hi, I would like to sell my house in Harare.'
            )}`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary w-full"
          >
            <MessageCircle size={16} /> WhatsApp us now
          </a>
          <Link to="/list-your-property" className="btn-outline w-full">
            I want to rent it out instead <ArrowRight size={15} />
          </Link>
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
            setAskingPrice('')
            setTimeline('')
            setMessage('')
          }}
        >
          Register another house
        </button>
      </div>
    )
  }

  return (
    <div id={id} className="rounded-2xl bg-white p-5 shadow-lift ring-1 ring-black/5 sm:p-7">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-green-50 text-green-700">
          <PhoneCall size={20} />
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold text-green-950">Register your house</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Leave your details and we will call or WhatsApp you, usually the same working day. No
            valuation fee and no obligation.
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
              <option value="">Choose a suburb...</option>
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
          <Field label="Asking price (USD)" hint="Optional. A rough figure is fine.">
            <input
              className={inputClass}
              type="number"
              min="0"
              step="1000"
              value={askingPrice}
              onChange={(event) => setAskingPrice(event.target.value)}
              placeholder="120000"
            />
          </Field>
        </div>

        <Field label="When do you want to sell?">
          <select
            className={inputClass}
            value={timeline}
            onChange={(event) => setTimeline(event.target.value)}
          >
            <option value="">Not sure yet</option>
            {TIMELINES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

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

        <Field label="Anything we should know?" hint="Optional. Condition, title deed, tenants, questions.">
          <textarea
            className={inputClass}
            rows={2}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="e.g. 4-bed house in Borrowdale, title deed ready, no tenants."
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
              <Loader2 size={16} className="animate-spin" /> Sending...
            </>
          ) : (
            <>
              Register my house <ArrowRight size={15} />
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
          We use these details only to contact you about selling your house. We do not publish your
          address or phone number, and we do not sell your data.
        </p>
      </form>
    </div>
  )
}
