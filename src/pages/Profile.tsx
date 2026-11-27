import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import imageCompression from 'browser-image-compression'
import { BadgeCheck, Camera, Loader2, LogOut, ShieldCheck, Sparkles, Trash2 } from 'lucide-react'
import { deleteMyAccount, updateProfile } from '../lib/api'
import { publicStorageUrl, supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import { formatDate, safeError } from '../lib/format'
import { Avatar, Field, PageLoader, inputClass } from '../components/ui'

export function ProfilePage() {
  const { profile, session, refreshProfile, signOut } = useAuth()
  const toast = useToast()
  const [params] = useSearchParams()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [accountType, setAccountType] = useState<'owner' | 'agent'>('owner')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [roleBusy, setRoleBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!profile) return
    setFullName(profile.full_name)
    setPhone(profile.phone ?? '')
    setWhatsapp(profile.whatsapp ?? '')
    setAccountType(profile.account_type ?? 'owner')
    setBio(profile.bio ?? '')
  }, [profile])

  if (!profile || !session) return <PageLoader label="Loading your profile…" />

  const becomeLandlord = params.get('become') === 'landlord' && profile.role === 'tenant'

  async function save(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      await updateProfile(profile!.id, {
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        whatsapp: whatsapp.trim() || null,
        account_type: profile!.role === 'landlord' || profile!.role === 'admin' ? accountType : null,
        bio: bio.trim() || null
      })
      await refreshProfile()
      toast('Profile saved.')
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function uploadAvatar(file: File | null) {
    if (!file || !profile) return
    setUploading(true)
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.2,
        maxWidthOrHeight: 512,
        fileType: 'image/webp',
        useWebWorker: true
      })
      const path = `${profile.id}/avatar.webp`
      const { error } = await supabase.storage
        .from('avatars')
        .upload(path, compressed, { upsert: true, contentType: 'image/webp' })
      if (error) throw error
      const url = `${publicStorageUrl('avatars', path)}?v=${Date.now()}`
      await updateProfile(profile.id, { avatar_url: url })
      await refreshProfile()
      toast('Profile photo updated.')
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setUploading(false)
    }
  }

  async function removeAccount() {
    const ok = window.confirm(
      'Delete your RentaMusha account and all your listings and messages? This cannot be undone.'
    )
    if (!ok) return
    setDeleting(true)
    try {
      await deleteMyAccount()
      toast('Your account has been deleted.')
      await signOut()
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function becomeLandlordNow() {
    setRoleBusy(true)
    try {
      await updateProfile(profile!.id, { role: 'landlord' })
      await refreshProfile()
      toast('You can now list a house.')
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setRoleBusy(false)
    }
  }

  return (
    <div className="container-x max-w-3xl py-8 lg:py-10">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">Your account</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-green-950">Profile</h1>
        <p className="mt-1 text-sm text-muted">
          Your phone and WhatsApp are only shown to signed-in users when they open one of your
          listings.
        </p>
      </div>

      {becomeLandlord && (
        <div className="mt-5 rounded-2xl bg-gold-50 p-5 ring-1 ring-gold-400/30">
          <div className="flex items-start gap-3">
            <Sparkles size={20} className="mt-0.5 shrink-0 text-gold-700" />
            <div>
              <h2 className="text-base font-extrabold text-gold-900">List a house</h2>
              <p className="mt-1 text-sm text-gold-800">
                Switch to a landlord account. It is free and you can switch back later.
              </p>
              <button
                type="button"
                onClick={() => void becomeLandlordNow()}
                className="btn-gold btn-sm mt-3"
                disabled={roleBusy}
              >
                {roleBusy ? 'Switching...' : 'Switch to landlord account'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card mt-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={profile.full_name} src={profile.avatar_url} size={72} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-green-950">{profile.full_name}</h2>
              {profile.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
                  <BadgeCheck size={14} /> Verified
                </span>
              )}
              <span className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-extrabold capitalize text-green-900">
                {profile.role}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted">
              {session.user.email} · joined {formatDate(profile.created_at)}
            </p>
          </div>
          <label className="btn-outline btn-sm cursor-pointer">
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
            {uploading ? 'Uploading…' : 'Change photo'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(event) => {
                void uploadAvatar(event.target.files?.[0] ?? null)
                event.target.value = ''
              }}
            />
          </label>
        </div>

        <form onSubmit={save} className="mt-6 space-y-4 border-t border-black/5 pt-6">
          <Field label="Full name" required>
            <input
              className={inputClass}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength={120}
              required
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone number" hint="Shown to signed-in users only.">
              <input
                className={inputClass}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+263 77 123 4567"
                maxLength={32}
              />
            </Field>
            <Field label="WhatsApp number" hint="Digits with country code, e.g. 263771234567.">
              <input
                className={inputClass}
                value={whatsapp}
                onChange={(event) => setWhatsapp(event.target.value)}
                placeholder="263771234567"
                maxLength={32}
              />
            </Field>
          </div>

          {(profile.role === 'landlord' || profile.role === 'admin') && (
            <Field label="I am a…">
              <select
                className={inputClass}
                value={accountType}
                onChange={(event) => setAccountType(event.target.value as 'owner' | 'agent')}
              >
                <option value="owner">Property owner</option>
                <option value="agent">Registered agent</option>
              </select>
            </Field>
          )}

          <Field label="About you" hint="Optional. One or two lines about the homes you manage.">
            <textarea
              className={inputClass}
              rows={3}
              value={bio}
              maxLength={500}
              onChange={(event) => setBio(event.target.value)}
              placeholder="I manage two family houses in Avondale."
            />
          </Field>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button className="btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Saving…
                </>
              ) : (
                'Save profile'
              )}
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="btn-ghost btn-sm text-red-700 hover:bg-red-50"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </form>
      </div>

      <div className="card mt-4 p-5">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-green-50 text-green-700">
            <ShieldCheck size={19} />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-extrabold text-green-950">
              {profile.role === 'tenant'
                ? 'Want to list a house?'
                : profile.verified
                  ? 'You are a verified landlord'
                  : 'Get verified'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {profile.role === 'tenant'
                ? 'Switch to a landlord account to add your property. It is free and takes one tap.'
                : profile.verified
                  ? 'Tenants see the Verified badge on your listings. Keep your contact details up to date.'
                  : 'We verify landlords after a short phone call or visit. It usually takes one working day.'}
            </p>
            {profile.role === 'tenant' ? (
              <button
                type="button"
                className="btn-outline btn-sm mt-3"
                onClick={() => void becomeLandlordNow()}
                disabled={roleBusy}
              >
                {roleBusy ? 'Switching...' : 'Switch to landlord account'}
              </button>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to="/dashboard" className="btn-outline btn-sm">
                  Go to dashboard
                </Link>
                {profile.role === 'admin' && (
                  <Link to="/admin" className="btn-outline btn-sm">
                    Admin console
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card mt-4 border-red-100 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-green-950">Delete your account</h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
              This removes your profile, listings, photos, saved homes and messages. We keep no copy
              of your account after deletion. You can also ask us by emailing{' '}
              <a className="font-bold text-green-700" href="mailto:elviskwaramba@gmail.com">
                elviskwaramba@gmail.com
              </a>
              .
            </p>
          </div>
          <button
            type="button"
            className="btn-ghost btn-sm text-red-700 hover:bg-red-50"
            onClick={() => void removeAccount()}
            disabled={deleting}
          >
            {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            {deleting ? 'Deleting...' : 'Delete account'}
          </button>
        </div>
      </div>
    </div>
  )
}
