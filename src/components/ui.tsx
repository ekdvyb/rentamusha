import { useEffect, useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  BadgeCheck,
  Copy,
  Home,
  Loader2,
  ShieldCheck,
  X
} from 'lucide-react'
import { cn, initials } from '../lib/format'
import type { ListingStatus } from '../lib/types'

export const inputClass =
  'w-full rounded-xl border border-green-900/15 bg-white px-3.5 py-2.5 text-sm font-medium text-ink shadow-sm outline-none transition placeholder:text-muted/60 focus:border-green-500 focus:ring-2 focus:ring-green-500/20'

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 text-sm font-semibold text-muted">
      <Loader2 size={18} className="animate-spin text-green-600" />
      {label && <span>{label}</span>}
    </div>
  )
}

export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="grid min-h-[55vh] place-items-center">
      <Spinner label={label} />
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  body,
  action
}: {
  icon?: ReactNode
  title: string
  body?: string
  action?: ReactNode
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-700">
        {icon ?? <Home size={24} />}
      </div>
      <h3 className="mt-4 text-lg font-extrabold text-green-950">{title}</h3>
      {body && <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Avatar({
  name,
  src,
  size = 40
}: {
  name: string | null | undefined
  src?: string | null
  size?: number
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Profile photo'}
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover ring-2 ring-white"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full bg-green-600 font-extrabold text-white ring-2 ring-white"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden
    >
      {initials(name)}
    </span>
  )
}

export function VerifiedBadge({ verified, small = false }: { verified: boolean; small?: boolean }) {
  if (!verified) return null
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-green-50 font-bold text-green-700 ring-1 ring-green-600/15',
        small ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      )}
    >
      <BadgeCheck size={small ? 12 : 14} />
      Verified
    </span>
  )
}

const statusStyles: Record<ListingStatus, string> = {
  draft: 'bg-sand text-muted',
  pending: 'bg-gold-100 text-gold-800',
  active: 'bg-green-50 text-green-700',
  rented: 'bg-blue-50 text-blue-700',
  suspended: 'bg-red-50 text-red-700',
  rejected: 'bg-red-50 text-red-700'
}

export function StatusBadge({ status }: { status: ListingStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-extrabold capitalize',
        statusStyles[status]
      )}
    >
      {status}
    </span>
  )
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md'
}: {
  open: boolean
  onClose: () => void
  title?: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null
  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' }

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <button aria-label="Close dialog" className="absolute inset-0 bg-green-950/45 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={cn(
          'relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-cream shadow-2xl animate-scale-in sm:rounded-[28px]',
          widths[size]
        )}
      >
        {(title || subtitle) && (
          <div className="flex items-start justify-between gap-4 border-b border-black/5 bg-white px-5 py-4 sm:px-6">
            <div>
              {title && <h2 className="text-lg font-extrabold text-green-950 sm:text-xl">{title}</h2>}
              {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-black/5 text-ink/70 transition hover:bg-black/10"
            >
              <X size={17} />
            </button>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="border-t border-black/5 bg-white px-5 py-4 sm:px-6">{footer}</div>}
      </div>
    </div>
  )
}

export function Field({
  label,
  hint,
  error,
  required,
  children
}: {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-green-900">
        {label}
        {required && <span className="text-gold-600">*</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && (
        <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-red-700">
          <AlertTriangle size={12} /> {error}
        </span>
      )}
    </label>
  )
}

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="btn-outline btn-sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1800)
        } catch {
          setCopied(false)
        }
      }}
    >
      <Copy size={13} /> {copied ? 'Copied' : label}
    </button>
  )
}

export function TrustNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-green-50 px-3.5 py-3 text-xs font-medium text-green-900">
      <ShieldCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
      <span>{children}</span>
    </div>
  )
}
