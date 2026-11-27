import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { PageLoader } from './ui'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading, configured } = useAuth()
  const location = useLocation()

  if (!configured) return <ConfigNotice />
  if (loading) return <PageLoader />
  if (!session) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }
  return <>{children}</>
}

export function RequireLandlord({ children }: { children: ReactNode }) {
  const { profile, loading, profileLoading, configured } = useAuth()

  if (!configured) return <ConfigNotice />
  if (loading || profileLoading) return <PageLoader label="Loading your account…" />
  if (!profile) return <PageLoader label="Loading your profile…" />
  if (profile.role === 'tenant') return <Navigate to="/profile?become=landlord" replace />
  return <>{children}</>
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { profile, loading, profileLoading, configured } = useAuth()

  if (!configured) return <ConfigNotice />
  if (loading || profileLoading) return <PageLoader label="Checking your access…" />
  if (profile?.role !== 'admin' && !profile?.is_super_admin) return <Navigate to="/" replace />
  return <>{children}</>
}

export function ConfigNotice() {
  return (
    <div className="container-x py-16">
      <div className="card mx-auto max-w-xl p-7 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gold-100 text-gold-700">
          <AlertTriangle size={22} />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-green-950">Supabase is not connected yet</h1>
        <p className="mt-2 text-sm text-muted">
          Add <code className="rounded bg-sand px-1.5 py-0.5 text-xs">VITE_SUPABASE_URL</code> and{' '}
          <code className="rounded bg-sand px-1.5 py-0.5 text-xs">VITE_SUPABASE_ANON_KEY</code> to a
          local <code className="rounded bg-sand px-1.5 py-0.5 text-xs">.env.local</code> file, then
          restart the dev server. On hosted builds the values are set in the hosting provider's environment settings.
        </p>
        <p className="mt-3 text-xs text-muted">See README.md → Local setup.</p>
      </div>
    </div>
  )
}
