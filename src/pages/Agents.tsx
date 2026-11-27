import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShieldCheck
} from 'lucide-react'
import { AgentLookupForm } from '../components/AgentLookupForm'
import { CopyButton, Field, inputClass } from '../components/ui'
import { registerAgent } from '../lib/api'
import { SITE } from '../lib/content'
import { useAuth } from '../lib/auth'
import { safeError } from '../lib/format'
import { isSupabaseConfigured } from '../lib/supabase'
import { useToast } from '../lib/toast'

type Tab = 'check' | 'register'

interface FormState {
  fullName: string
  phone: string
  whatsapp: string
  agencyName: string
  suburb: string
  landlordName: string
  landlordPhone: string
  propertySuburb: string
  propertyAddress: string
  mandateReference: string
  message: string
}

const emptyForm: FormState = {
  fullName: '',
  phone: '',
  whatsapp: '',
  agencyName: '',
  suburb: '',
  landlordName: '',
  landlordPhone: '',
  propertySuburb: '',
  propertyAddress: '',
  mandateReference: '',
  message: ''
}

const rules = [
  'No viewing fees. You never pay just to stand inside a house.',
  'No paid WhatsApp groups promising secret listings.',
  'Any agent must name the owner and show a written mandate.',
  'Rent and deposits are paid directly, with a written receipt.'
]

export function AgentsPage() {
  const { profile } = useAuth()
  const toast = useToast()
  const [tab, setTab] = useState<Tab>('check')
  const [form, setForm] = useState<FormState>(emptyForm)
  const [mandateAccepted, setMandateAccepted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [code, setCode] = useState('')

  useEffect(() => {
    if (!profile) return
    setForm((current) => ({
      ...current,
      fullName: current.fullName || profile.full_name || '',
      phone: current.phone || profile.phone || '',
      whatsapp: current.whatsapp || profile.whatsapp || ''
    }))
  }, [profile])

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!mandateAccepted) {
      toast('Confirm that you have a written owner mandate.', 'error')
      return
    }
    setBusy(true)
    try {
      const verificationCode = await registerAgent({
        fullName: form.fullName,
        phone: form.phone,
        whatsapp: form.whatsapp,
        agencyName: form.agencyName,
        suburb: form.suburb,
        landlordName: form.landlordName,
        landlordPhone: form.landlordPhone,
        propertySuburb: form.propertySuburb,
        propertyAddress: form.propertyAddress,
        mandateReference: form.mandateReference,
        message: form.message
      })
      setCode(verificationCode)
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
        <div className="container-x relative grid gap-8 py-12 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-300">
              Agent registry
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl font-semibold leading-[1.04] sm:text-5xl">
              Check the agent before you pay.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
              No viewing fees. No paid WhatsApp groups. Every agent on RentaMusha registers with the
              owner's name and a written mandate, then gets a code tenants can check.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {rules.map((rule) => (
                <p key={rule} className="flex items-start gap-2 text-xs font-semibold text-white/75">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-gold-300" /> {rule}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-white/5 p-3 shadow-2xl backdrop-blur">
            <div className="rounded-[22px] bg-cream p-4 text-green-950 sm:p-5">
              <AgentLookupForm compact />
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-10 lg:py-14">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('check')}
            className={
              tab === 'check'
                ? 'btn-primary btn-sm'
                : 'btn-outline btn-sm'
            }
          >
            <ShieldCheck size={14} /> Check an agent
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={tab === 'register' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
          >
            <BadgeCheck size={14} /> I am an agent
          </button>
        </div>

        {tab === 'check' ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
            <AgentLookupForm />
            <div className="card p-5 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
                <AlertTriangle size={17} className="text-gold-600" /> Stop if you hear this
              </div>
              <ul className="mt-4 space-y-3">
                {[
                  '"Pay $10 to join the viewing group."',
                  '"Send EcoCash first and I will book a slot."',
                  '"The owner is abroad, so deal with me."',
                  '"I cannot show a mandate but the house is mine to let."',
                  '"Send money today or someone else will take it."'
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2 text-sm text-ink/80">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                    {line}
                  </li>
                ))}
              </ul>
              <Link to="/safety" className="btn-outline btn-sm mt-5">
                Full safety guide <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
                For legitimate agents
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
                Register once. Give tenants a code to check.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                We welcome agents with a real written mandate from the owner. We do not welcome
                secret markups, fake ownership claims or fees just to view a house.
              </p>
              <div className="mt-5 space-y-3 rounded-2xl bg-green-50 p-5">
                {[
                  'Enter the owner’s name, even if you prefer to call them landlord.',
                  'Add a mandate reference, such as the date and the owner’s ID number.',
                  'An admin checks the mandate before your record shows as verified.',
                  'Your verification code is public. The owner phone number is not.'
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2 text-xs font-semibold text-green-900">
                    <ShieldCheck size={14} className="mt-0.5 shrink-0 text-green-700" /> {item}
                  </p>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Need help with the mandate? WhatsApp {SITE.founder.name} on{' '}
                <a className="font-bold text-green-700" href={`https://wa.me/${SITE.founder.whatsapp}`}>
                  {SITE.founder.phone}
                </a>
                .
              </p>
            </div>

            {code ? (
              <div className="card p-6 text-center sm:p-8">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-700">
                  <CheckCircle2 size={28} />
                </div>
                <h2 className="mt-4 text-xl font-extrabold text-green-950">Registration received.</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                  Give this code to tenants. Your record starts as pending. It becomes verified only
                  after we confirm the written owner mandate.
                </p>
                <div className="mx-auto mt-5 flex max-w-sm items-center justify-between gap-3 rounded-2xl bg-green-950 px-4 py-3 text-white">
                  <div className="text-left">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-gold-300">
                      Your code
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-extrabold tracking-widest">{code}</p>
                  </div>
                  <CopyButton value={code} label="Copy" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCode('')
                    setForm(emptyForm)
                    setMandateAccepted(false)
                  }}
                  className="mt-4 text-xs font-bold text-green-700 hover:underline"
                >
                  Register another agent
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Your full name" required>
                    <input
                      className={inputClass}
                      value={form.fullName}
                      onChange={(event) => update('fullName', event.target.value)}
                      placeholder="e.g. Tapiwa Moyo"
                      maxLength={120}
                      required
                    />
                  </Field>
                  <Field label="Phone tenants can call" required>
                    <input
                      className={inputClass}
                      value={form.phone}
                      onChange={(event) => update('phone', event.target.value)}
                      placeholder="+263 77 123 4567"
                      inputMode="tel"
                      maxLength={32}
                      required
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="WhatsApp number" hint="Optional if it is the same as above.">
                    <input
                      className={inputClass}
                      value={form.whatsapp}
                      onChange={(event) => update('whatsapp', event.target.value)}
                      placeholder="+263 77 123 4567"
                      inputMode="tel"
                      maxLength={32}
                    />
                  </Field>
                  <Field label="Agency or business" hint="Optional.">
                    <input
                      className={inputClass}
                      value={form.agencyName}
                      onChange={(event) => update('agencyName', event.target.value)}
                      placeholder="Agency name"
                      maxLength={120}
                    />
                  </Field>
                </div>

                <div className="rounded-2xl bg-sand p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-green-900">
                    Owner and mandate
                  </p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <Field label="Owner’s full name" required>
                      <input
                        className={inputClass}
                        value={form.landlordName}
                        onChange={(event) => update('landlordName', event.target.value)}
                        placeholder="e.g. Mrs Chipo Banda"
                        maxLength={120}
                        required
                      />
                    </Field>
                    <Field label="Owner’s phone" hint="Private. Not shown in tenant lookups.">
                      <input
                        className={inputClass}
                        value={form.landlordPhone}
                        onChange={(event) => update('landlordPhone', event.target.value)}
                        placeholder="+263 77 000 0000"
                        inputMode="tel"
                        maxLength={32}
                      />
                    </Field>
                    <Field label="Property suburb" hint="Optional.">
                      <input
                        className={inputClass}
                        value={form.propertySuburb}
                        onChange={(event) => update('propertySuburb', event.target.value)}
                        placeholder="e.g. Avondale"
                        maxLength={120}
                      />
                    </Field>
                    <Field label="Mandate reference" hint="Date, ID number or document reference.">
                      <input
                        className={inputClass}
                        value={form.mandateReference}
                        onChange={(event) => update('mandateReference', event.target.value)}
                        placeholder="e.g. 12 Nov 2026 / ID 50-..."
                        maxLength={240}
                      />
                    </Field>
                  </div>
                  <div className="mt-4">
                    <Field label="Property address" hint="Optional. Private. Used to match your mandate.">
                      <input
                        className={inputClass}
                        value={form.propertyAddress}
                        onChange={(event) => update('propertyAddress', event.target.value)}
                        placeholder="Street address, if you are comfortable sharing it with us"
                        maxLength={240}
                      />
                    </Field>
                  </div>
                </div>

                <Field label="Anything we should know?" hint="Optional.">
                  <textarea
                    className={inputClass}
                    rows={3}
                    value={form.message}
                    onChange={(event) => update('message', event.target.value)}
                    placeholder="How you know the owner and how we can confirm the mandate."
                    maxLength={1000}
                  />
                </Field>

                <label className="flex items-start gap-2.5 text-xs font-semibold leading-relaxed text-ink/80">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded border-green-900/20 text-green-700 focus:ring-green-600"
                    checked={mandateAccepted}
                    onChange={(event) => setMandateAccepted(event.target.checked)}
                    required
                  />
                  I confirm I have a written mandate from the named owner, and I will show it if
                  asked.
                </label>

                <button
                  type="submit"
                  className="btn-primary w-full"
                  disabled={busy || !isSupabaseConfigured}
                >
                  {busy ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      Register as an agent <ArrowRight size={15} />
                    </>
                  )}
                </button>

                {!isSupabaseConfigured && (
                  <p className="rounded-xl bg-gold-50 px-3 py-2 text-xs font-semibold text-gold-900">
                    Registration is not connected yet. WhatsApp{' '}
                    <a className="underline" href={`https://wa.me/${SITE.founder.whatsapp}`}>
                      {SITE.founder.phone}
                    </a>{' '}
                    and we will register you manually.
                  </p>
                )}

                <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
                  <MessageCircle size={13} className="mt-0.5 shrink-0 text-green-600" />
                  Tenants never see the owner phone through this form. Only an admin sees the full
                  record while checking the mandate.
                </p>
              </form>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
