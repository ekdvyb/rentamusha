import { useState } from 'react'
import { HandHeart, Heart, Landmark, Loader2, MessageCircle, Smartphone, Sparkles } from 'lucide-react'
import { submitDonation } from '../lib/api'
import { SITE } from '../lib/content'
import { safeError } from '../lib/format'
import { useToast } from '../lib/toast'
import { CopyButton, Field, inputClass } from '../components/ui'

export function SupportPage() {
  const toast = useToast()
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [reference, setReference] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const { donation } = SITE
  const hasEcocash = !donation.ecocashNumber.toLowerCase().startsWith('add')
  const hasBank = donation.bankAccounts.length > 0

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setSending(true)
    try {
      await submitDonation({
        name: name.trim(),
        amount: amount ? Number(amount) : null,
        reference: reference.trim(),
        message: message.trim()
      })
      toast('Thank you. We will check the reference and confirm it.')
      setName('')
      setAmount('')
      setReference('')
      setMessage('')
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="container-x max-w-4xl py-8 lg:py-12">
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold-100 text-gold-700">
          <HandHeart size={26} />
        </div>
        <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
          Support RentaMusha
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-green-950 sm:text-5xl">
          Keep it free for everyone.
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          There are no listing fees, ads or commission. Donations pay for hosting, the domain and the
          time it takes to check listings and reports. Giving is optional.
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: <Sparkles size={18} />,
            title: 'Hosting and database',
            body: 'Supabase and GitHub Pages keep the site online.'
          },
          {
            icon: <Smartphone size={18} />,
            title: 'Phone checks later',
            body: 'Donations will fund SMS and phone verification when we can afford it.'
          },
          {
            icon: <Heart size={18} />,
            title: 'Safety reviews',
            body: 'Time spent checking reports and verifying landlords.'
          }
        ].map((item) => (
          <div key={item.title} className="card p-4">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-green-50 text-green-700">
              {item.icon}
            </div>
            <h2 className="mt-3 text-sm font-extrabold text-green-950">{item.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
            <Smartphone size={17} className="text-green-700" /> EcoCash
          </div>
          {hasEcocash ? (
            <>
              <p className="mt-3 text-xs font-semibold text-muted">Send to</p>
              <p className="text-lg font-extrabold text-green-950">{donation.ecocashNumber}</p>
              <p className="text-xs text-muted">{donation.ecocashName}</p>
              <div className="mt-3">
                <CopyButton value={donation.ecocashNumber} label="Copy number" />
              </div>
            </>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              EcoCash details are not ready yet. WhatsApp the founder below if you want to give now.
            </p>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
            <Landmark size={17} className="text-green-700" /> Bank transfer
          </div>
          {hasBank ? (
            <div className="mt-3 space-y-3 text-xs">
              <div>
                <p className="font-extrabold text-green-950">{donation.bankName}</p>
                <p className="text-muted">{donation.bankAccountName}</p>
                <p className="text-muted">Branch: {donation.bankBranch}</p>
              </div>
              {donation.bankAccounts.map((account) => (
                <div key={account.currency} className="rounded-xl bg-cream px-3 py-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">
                    {account.currency} account
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold tracking-wide text-green-950">
                    {account.number}
                  </p>
                  <div className="mt-2">
                    <CopyButton value={account.number} label={`Copy ${account.currency} account`} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Bank details are not ready yet. We will publish them here, never on a personal account.
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-green-900 px-5 py-4 text-white">
        <div>
          <p className="text-sm font-extrabold">Prefer to give another way?</p>
          <p className="text-xs text-white/65">WhatsApp the founder and we will arrange it.</p>
        </div>
        <a
          href={`https://wa.me/${SITE.founder.whatsapp}?text=${encodeURIComponent('Hi, I would like to support RentaMusha.')}`}
          target="_blank"
          rel="noreferrer"
          className="btn-gold btn-sm"
        >
          <MessageCircle size={14} /> WhatsApp
        </a>
      </div>

      <div className="card mt-8 p-5 sm:p-7">
        <h2 className="font-display text-2xl font-semibold text-green-950">I have sent a donation</h2>
        <p className="mt-1 text-sm text-muted">
          Send the reference so we can match it and thank you. Your name is only shown if you say it
          is okay.
        </p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name">
              <input
                className={inputClass}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Tanaka M."
              />
            </Field>
            <Field label="Amount (USD)">
              <input
                className={inputClass}
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="5"
              />
            </Field>
          </div>
          <Field label="Payment reference" hint="The EcoCash or bank reference on your receipt.">
            <input
              className={inputClass}
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="e.g. MP240826.1234.A56789"
            />
          </Field>
          <Field label="Message" hint="Optional. Say if you are happy to be thanked publicly.">
            <textarea
              className={inputClass}
              rows={3}
              maxLength={1000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Optional message"
            />
          </Field>
          <button className="btn-primary w-full sm:w-auto" disabled={sending}>
            {sending ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Sending...
              </>
            ) : (
              'Send confirmation'
            )}
          </button>
        </form>
      </div>

      <div className="mt-6 rounded-2xl bg-sand px-5 py-4 text-center">
        <p className="text-sm font-extrabold text-green-950">Supporters</p>
        <p className="mt-1 text-xs text-muted">
          We list supporters only with permission. Every donation goes towards the site, not to a
          middleman.
        </p>
      </div>
    </div>
  )
}
