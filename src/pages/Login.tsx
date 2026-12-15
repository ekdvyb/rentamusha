import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowRight, BadgeCheck, KeyRound, Loader2, Lock, ShieldCheck } from 'lucide-react'
import { isSupabaseConfigured, googleAuthEnabled, siteUrl, supabase } from '../lib/supabase'
import {
  adminPasswordError,
  createSuperAdminAccount,
  isSuperAdminEmail,
  superAdminAccountExists,
  SUPER_ADMIN_EMAIL
} from '../lib/adminSetup'
import { rememberReturnTo } from '../lib/auth'
import { safeError } from '../lib/format'
import { Logo } from '../components/Logo'
import { Field, inputClass } from '../components/ui'

export function LoginPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const next = params.get('next') || ''
  const [mode, setMode] = useState<'signin' | 'signup'>(params.get('mode') === 'signup' ? 'signup' : 'signin')
  const [role, setRole] = useState<'tenant' | 'landlord'>(params.get('role') === 'landlord' ? 'landlord' : 'tenant')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [setup, setSetup] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  function destination() {
    if (next) return next
    return role === 'landlord' ? '/dashboard' : '/'
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)

    try {
      if (setup) {
        const passwordProblem = adminPasswordError(password)
        if (passwordProblem) throw new Error(passwordProblem)
        const signedIn = await createSuperAdminAccount(password)
        if (signedIn) {
          navigate('/admin', { replace: true })
        } else {
          setSetup(false)
          setMode('signin')
          setMessage(
            'Admin account created. Confirm your email, then sign in using the password you chose.'
          )
          setPassword('')
        }
        return
      }

      if (isSuperAdminEmail(email)) {
        const exists = await superAdminAccountExists(email)
        if (!exists) {
          setSetup(true)
          setPassword('')
          return
        }
      }

      if (mode === 'signin') {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
        if (signInError) throw signInError
        const { data: profileRow } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle()
        const accountRole = profileRow?.role || data.user?.user_metadata?.role || role
        navigate(next || (accountRole === 'admin' ? '/admin' : accountRole === 'landlord' ? '/dashboard' : '/'), {
          replace: true
        })
      } else {
        if (fullName.trim().length < 2) throw new Error('Please enter your full name.')
        if (password.length < 6) throw new Error('Use at least 6 characters for your password.')
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim(), role },
            emailRedirectTo: siteUrl
          }
        })
        if (signUpError) throw signUpError
        if (data.session) {
          navigate(destination(), { replace: true })
        } else {
          setMessage(
            'Account created. Check your email for the confirmation link, then come back and sign in.'
          )
          setMode('signin')
        }
      }
    } catch (err) {
      setError(safeError(err))
    } finally {
      setBusy(false)
    }
  }

  async function google() {
    setError('')
    setBusy(true)
    try {
      rememberReturnTo(destination())
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: siteUrl }
      })
      if (oauthError) throw oauthError
    } catch (err) {
      setError(safeError(err))
      setBusy(false)
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="container-x py-16">
        <div className="card mx-auto max-w-md p-7 text-center">
          <AlertTriangle className="mx-auto text-gold-600" size={28} />
          <h1 className="mt-3 text-xl font-extrabold text-green-950">Connect Supabase first</h1>
          <p className="mt-2 text-sm text-muted">
            Add your project URL and anon key to <code className="rounded bg-sand px-1.5 py-0.5">.env.local</code>.
            See README.md for the full setup.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="container-x py-8 lg:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-lift ring-1 ring-black/5 lg:grid-cols-[1fr_1.05fr]">
        <div className="relative hidden bg-green-900 p-9 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="relative">
            <Logo light size={42} showTagline />
            <h1 className="mt-8 font-display text-4xl font-semibold leading-tight text-white">
              One account.
              <br />
              Direct contact.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Sign in to see landlord contact details, save houses and keep your enquiries in one
              place. Landlords use the same account to manage their listings.
            </p>
          </div>

          <ul className="relative mt-8 space-y-4 text-sm">
            {[
              { icon: <BadgeCheck size={18} />, text: 'Verified landlord badges' },
              { icon: <Lock size={18} />, text: 'Phone numbers stay behind the sign-in' },
              { icon: <ShieldCheck size={18} />, text: 'Report a listing to the team' },
              { icon: <ArrowRight size={18} />, text: 'Free while we test Harare' }
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-white/85">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-gold-300">
                  {item.icon}
                </span>
                {item.text}
              </li>
            ))}
          </ul>

          <p className="relative text-xs font-semibold text-white/40">
            RentaMusha · Harare rentals, direct.
          </p>
        </div>

        <div className="p-6 sm:p-9">
          {setup ? (
            <button
              type="button"
              onClick={() => {
                setSetup(false)
                setError('')
                setPassword('')
              }}
              className="rounded-full bg-sand px-4 py-2 text-sm font-extrabold text-green-900"
            >
              ← Back to log in
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('signin')
                  setError('')
                }}
                className={`rounded-full px-4 py-2 text-sm font-extrabold transition ${
                  mode === 'signin' ? 'bg-green-600 text-white' : 'bg-sand text-green-900'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup')
                  setError('')
                }}
                className={`rounded-full px-4 py-2 text-sm font-extrabold transition ${
                  mode === 'signup' ? 'bg-green-600 text-white' : 'bg-sand text-green-900'
                }`}
              >
                Create account
              </button>
            </div>
          )}

          <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-green-950">
            {setup
              ? 'Create the super admin account'
              : mode === 'signin'
                ? 'Welcome back'
                : role === 'landlord'
                  ? 'Create a landlord account'
                  : 'Create an account'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {setup
              ? `First time using ${SUPER_ADMIN_EMAIL}. Choose a strong password to create your protected admin account.`
              : mode === 'signin'
                ? 'Sign in to contact landlords, save houses and see your messages.'
                : role === 'landlord'
                  ? 'List your house free. No commission when it is rented.'
                  : 'Free for tenants and landlords. No card needed.'}
          </p>
          {setup && (
            <div className="mt-4 flex gap-2 rounded-xl bg-green-50 px-3 py-2.5 text-xs font-semibold text-green-900">
              <KeyRound size={16} className="mt-0.5 shrink-0" />
              <span>
                Use at least 8 characters, including a letter and a number. You can change it later
                from the admin console.
              </span>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <Field label="Full name" required>
                <input
                  className={inputClass}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="e.g. Tanaka Moyo"
                  autoComplete="name"
                  required
                />
              </Field>
            )}

            <Field label="Email" required>
              <input
                className={inputClass}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                readOnly={setup}
                required
              />
            </Field>

            <Field
              label={setup ? 'Choose admin password' : 'Password'}
              required
              hint={
                setup
                  ? 'At least 8 characters, including a letter and a number.'
                  : mode === 'signup'
                    ? 'At least 6 characters.'
                    : undefined
              }
            >
              <input
                className={inputClass}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                autoComplete={setup || mode === 'signup' ? 'new-password' : 'current-password'}
                required
                minLength={setup ? 8 : 6}
              />
            </Field>

            {mode === 'signup' && (
              <div>
                <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-green-900">
                  I am a…
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'tenant', label: 'Tenant', hint: 'Looking for a house' },
                    { value: 'landlord', label: 'Landlord', hint: 'Listing a property' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setRole(option.value as 'tenant' | 'landlord')}
                      className={`rounded-xl border-2 px-3 py-2.5 text-left transition ${
                        role === option.value
                          ? 'border-green-600 bg-green-50'
                          : 'border-green-900/10 bg-white hover:border-green-600/40'
                      }`}
                    >
                      <span className="block text-sm font-extrabold text-green-950">{option.label}</span>
                      <span className="block text-[11px] text-muted">{option.hint}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-50 px-3.5 py-3 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}
            {message && (
              <div className="rounded-xl bg-green-50 px-3.5 py-3 text-xs font-semibold text-green-800">
                {message}
              </div>
            )}

            <button className="btn-primary w-full" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Please wait…
                </>
              ) : setup ? (
                'Create super admin account'
              ) : mode === 'signin' ? (
                'Log in'
              ) : (
                'Create free account'
              )}
            </button>
          </form>

          {googleAuthEnabled && !setup && (
            <>
              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-black/10" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted">or</span>
                <span className="h-px flex-1 bg-black/10" />
              </div>

              <button type="button" onClick={() => void google()} className="btn-outline w-full" disabled={busy}>
                <GoogleIcon /> Continue with Google
              </button>
            </>
          )}

          <Link
            to="/list-your-property"
            className="mt-3 block text-center text-xs font-bold text-green-700 hover:underline"
          >
            Not ready to sign up? Ask us to call you →
          </Link>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-muted">
            By continuing you agree to our{' '}
            <Link to="/legal" className="font-bold text-green-700 hover:underline">
              terms and privacy notice
            </Link>
            . We do not post to your account.
          </p>
        </div>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 40.2 44 35 44 24c0-1.3-.1-2.3-.4-3.5z"
      />
    </svg>
  )
}
