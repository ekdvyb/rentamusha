import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, BadgeCheck, Loader2, Search, ShieldCheck } from 'lucide-react'
import { lookupAgent } from '../lib/api'
import { cn, formatDate, safeError } from '../lib/format'
import { useToast } from '../lib/toast'
import type { AgentLookupResult, AgentStatus } from '../lib/types'
import { CopyButton, inputClass } from './ui'

const statusStyles: Record<AgentStatus, string> = {
  verified: 'bg-green-50 text-green-700 ring-green-600/20',
  pending: 'bg-gold-50 text-gold-800 ring-gold-400/30',
  rejected: 'bg-red-50 text-red-700 ring-red-500/20'
}

function AgentResult({ result }: { result: AgentLookupResult }) {
  const verified = result.status === 'verified'

  return (
    <div className="mt-4 rounded-2xl border border-green-950/10 bg-white p-4 ring-1 ring-black/5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ring-1',
            statusStyles[result.status]
          )}
        >
          {verified && <BadgeCheck size={12} />}
          {result.status}
        </span>
        <span className="rounded-full bg-sand px-2.5 py-1 text-[10px] font-extrabold text-green-900">
          {result.verification_code}
        </span>
      </div>

      <h4 className="mt-3 text-sm font-extrabold text-green-950">{result.full_name}</h4>
      {result.agency_name && (
        <p className="mt-0.5 text-xs font-semibold text-muted">{result.agency_name}</p>
      )}
      {result.suburb && <p className="mt-0.5 text-xs text-muted">Based in {result.suburb}</p>}

      <div className="mt-3 space-y-1.5 border-t border-black/5 pt-3 text-xs leading-relaxed text-ink/75">
        {verified ? (
          <>
            <p className="flex items-start gap-1.5">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-green-600" />
              Owner mandate confirmed. Linked to {result.linked_landlord || 'a named owner'}.
            </p>
            {result.verified_at && (
              <p className="pl-5 text-muted">Verified on {formatDate(result.verified_at)}.</p>
            )}
          </>
        ) : (
          <p className="flex items-start gap-1.5">
            <AlertTriangle size={14} className="mt-0.5 shrink-0 text-gold-600" />
            {result.status === 'pending'
              ? 'Registration received. Mandate not confirmed yet. Do not treat this agent as verified.'
              : 'This registration is not approved. Do not deal with this person as a verified agent.'}
          </p>
        )}
        <p className="text-muted">
          A verified badge means the owner mandate was checked. It is not a guarantee about a
          specific house.
        </p>
        <p className="text-muted">The owner phone number is never shown in a public check.</p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <CopyButton value={result.verification_code} label="Copy code" />
        <Link to="/safety" className="btn-ghost btn-sm">
          View safety guide
        </Link>
      </div>
    </div>
  )
}

export function AgentLookupForm({ compact = false }: { compact?: boolean }) {
  const toast = useToast()
  const [identifier, setIdentifier] = useState('')
  const [result, setResult] = useState<AgentLookupResult | null>(null)
  const [searched, setSearched] = useState(false)
  const [busy, setBusy] = useState(false)

  async function check(event: React.FormEvent) {
    event.preventDefault()
    if (identifier.trim().length < 3) {
      toast('Enter an agent phone number or verification code.', 'error')
      return
    }
    setBusy(true)
    try {
      const rows = await lookupAgent(identifier)
      setResult(rows[0] ?? null)
      setSearched(true)
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={cn(compact ? '' : 'card p-5 sm:p-6')}>
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-green-50 text-green-700">
          <ShieldCheck size={19} />
        </div>
        <div>
          <h3 className="text-base font-extrabold text-green-950">Check an agent</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            Use the phone number or code they gave you. The check is public and free.
          </p>
        </div>
      </div>

      <form onSubmit={check} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Agent phone or verification code</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-green-600"
          />
          <input
            className={cn(inputClass, 'pl-9')}
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder="Phone number or code"
            maxLength={40}
          />
        </label>
        <button type="submit" className="btn-primary shrink-0 px-4 py-2.5" disabled={busy}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          {busy ? 'Checking' : 'Check'}
        </button>
      </form>

      {searched && !result && (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs leading-relaxed text-red-800">
          <p className="font-extrabold">No agent record found.</p>
          <p className="mt-1">
            Stop. Do not pay a viewing fee or join a paid WhatsApp group on this person's say-so.
            Ask for the owner mandate and meet at the property first.
          </p>
          <Link to="/safety" className="mt-2 inline-block font-extrabold underline underline-offset-2">
            Read the safety guide
          </Link>
        </div>
      )}

      {result && <AgentResult result={result} />}

      {!compact && (
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          Registration is open to legitimate agents. Every record must name the owner and the
          written mandate before an admin can verify it.
        </p>
      )}
    </div>
  )
}
