import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import imageCompression from 'browser-image-compression'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  ShieldCheck,
  Trash2
} from 'lucide-react'
import {
  createListing,
  deleteListingPhoto,
  fetchListingForEdit,
  insertListingPhotos,
  photoUrl,
  updateListing
} from '../lib/api'
import { publicStorageUrl, supabase } from '../lib/supabase'
import {
  AMENITY_OPTIONS,
  HARARE_SUBURBS,
  PHOTO_GUIDE,
  PROPERTY_TYPES,
  SECURITY_OPTIONS,
  SITE,
  SUBURB_CENTRES
} from '../lib/content'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import { money, safeError } from '../lib/format'
import { MapPicker } from '../components/MapPicker'
import { SafeImage } from '../components/SafeImage'
import { Field, PageLoader, inputClass } from '../components/ui'

interface FormState {
  title: string
  description: string
  property_type: string
  suburb: string
  rent: string
  deposit: string
  bedrooms: string
  bathrooms: string
  furnished: boolean
  available_from: string
  water_source: string
  water_reliability: string
  electricity: string
  security: string[]
  amenities: string[]
  house_rules: string
  address_line: string
  lat: number
  lng: number
  pledge: boolean
}

interface DraftPhoto {
  id?: string
  storage_path: string
  url: string
}

const DEFAULT_CENTRE = { lat: -17.8252, lng: 31.0335 }

const emptyForm: FormState = {
  title: '',
  description: '',
  property_type: 'House',
  suburb: '',
  rent: '',
  deposit: '',
  bedrooms: '3',
  bathrooms: '2',
  furnished: false,
  available_from: '',
  water_source: '',
  water_reliability: '',
  electricity: '',
  security: [],
  amenities: [],
  house_rules: '',
  address_line: '',
  lat: DEFAULT_CENTRE.lat,
  lng: DEFAULT_CENTRE.lng,
  pledge: false
}

const steps = ['Basics', 'Details', 'Photos', 'Review']

export function NewListingPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const { session } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [step, setStep] = useState(1)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [photos, setPhotos] = useState<DraftPhoto[]>([])
  const [removed, setRemoved] = useState<DraftPhoto[]>([])
  const [originalStatus, setOriginalStatus] = useState<string>('draft')
  const [loading, setLoading] = useState(editing)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    let active = true
    setLoading(true)
    fetchListingForEdit(id)
      .then((row) => {
        if (!active) return
        if (!row) {
          toast('Listing not found.', 'error')
          navigate('/dashboard')
          return
        }
        setOriginalStatus(row.status)
        setForm({
          title: row.title,
          description: row.description,
          property_type: row.property_type,
          suburb: row.suburb,
          rent: String(row.rent_usd),
          deposit: String(row.deposit_usd),
          bedrooms: String(row.bedrooms),
          bathrooms: String(row.bathrooms),
          furnished: row.furnished,
          available_from: row.available_from ?? '',
          water_source: row.water_source ?? '',
          water_reliability: row.water_reliability ?? '',
          electricity: row.electricity ?? '',
          security: row.security ?? [],
          amenities: row.amenities ?? [],
          house_rules: row.house_rules ?? '',
          address_line: row.address_line ?? '',
          lat: row.lat ?? row.map_lat ?? DEFAULT_CENTRE.lat,
          lng: row.lng ?? row.map_lng ?? DEFAULT_CENTRE.lng,
          pledge: true
        })
        setPhotos(
          (row.listing_photos ?? []).map((photo) => ({
            id: photo.id,
            storage_path: photo.storage_path ?? '',
            url: photoUrl(photo)
          }))
        )
      })
      .catch((err) => toast(safeError(err), 'error'))
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function setSuburb(value: string) {
    const centre = SUBURB_CENTRES[value]
    setForm((current) => ({
      ...current,
      suburb: value,
      lat: centre?.lat ?? current.lat,
      lng: centre?.lng ?? current.lng
    }))
  }

  function toggleArray(key: 'security' | 'amenities', value: string) {
    setForm((current) => {
      const list = current[key]
      return {
        ...current,
        [key]: list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
      }
    })
  }

  async function uploadFiles(files: FileList | null) {
    if (!files || !session) return
    setUploading(true)
    setError('')
    try {
      const available = Math.max(0, 16 - photos.length)
      const selected = Array.from(files).slice(0, available)
      for (const file of selected) {
        if (!file.type.startsWith('image/')) continue
        const compressed = await imageCompression(file, {
          maxSizeMB: 0.5,
          maxWidthOrHeight: 1600,
          fileType: 'image/webp',
          useWebWorker: true
        })
        const path = `${session.user.id}/${crypto.randomUUID()}.webp`
        const { error: uploadError } = await supabase.storage
          .from('listing-photos')
          .upload(path, compressed, {
            contentType: 'image/webp',
            cacheControl: '31536000',
            upsert: false
          })
        if (uploadError) throw uploadError
        const url = publicStorageUrl('listing-photos', path)
        setPhotos((current) => [...current, { storage_path: path, url }])
      }
    } catch (err) {
      setError(safeError(err))
    } finally {
      setUploading(false)
    }
  }

  async function removePhoto(photo: DraftPhoto) {
    setPhotos((current) =>
      current.filter((item) => (item.id ?? item.storage_path) !== (photo.id ?? photo.storage_path))
    )
    if (photo.id) {
      setRemoved((current) => [...current, photo])
    } else if (photo.storage_path) {
      await supabase.storage.from('listing-photos').remove([photo.storage_path])
    }
  }

  function validate(currentStep: number) {
    if (currentStep === 1) {
      if (form.title.trim().length < 8) return 'Give the listing a clear title (at least 8 characters).'
      if (!form.suburb) return 'Choose a suburb.'
      if (!form.rent || Number(form.rent) <= 0) return 'Enter the monthly rent.'
      if (!form.bedrooms || !form.bathrooms) return 'Enter the number of bedrooms and bathrooms.'
    }
    if (currentStep === 2) {
      if (form.description.trim().length < 40)
        return 'Write at least 40 characters about the house. Tenants need the honest details.'
      if (!form.water_source.trim()) return 'Tell tenants where the water comes from.'
      if (!form.electricity.trim()) return 'Describe the electricity setup.'
    }
    if (currentStep === 3) {
      if (photos.length < 4) return 'Add at least 4 photos. The guide below shows what tenants look for.'
    }
    if (currentStep === 4) {
      if (form.address_line.trim().length < 5)
        return 'Add the street address. It is only shown to signed-in users.'
      if (!form.pledge) return 'Please confirm the honesty pledge before submitting.'
    }
    return null
  }

  function next() {
    const message = validate(step)
    if (message) {
      setError(message)
      return
    }
    setError('')
    setStep((current) => Math.min(4, current + 1))
  }

  function back() {
    setError('')
    setStep((current) => Math.max(1, current - 1))
  }

  async function submit() {
    const message = validate(4)
    if (message) {
      setError(message)
      return
    }
    if (!session) return
    setSaving(true)
    setError('')

    try {
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        description: form.description.trim(),
        property_type: form.property_type,
        city: 'Harare',
        suburb: form.suburb,
        address_line: form.address_line.trim(),
        rent_usd: Number(form.rent),
        deposit_usd: Number(form.deposit || 0),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        furnished: form.furnished,
        available_from: form.available_from || null,
        water_source: form.water_source.trim(),
        water_reliability: form.water_reliability.trim() || null,
        electricity: form.electricity.trim(),
        security: form.security,
        amenities: form.amenities,
        house_rules: form.house_rules.trim() || null,
        lat: form.lat,
        lng: form.lng,
        map_lat: form.lat,
        map_lng: form.lng
      }

      if (editing && id) {
        if (originalStatus === 'rejected' || originalStatus === 'draft') payload.status = 'pending'
        await updateListing(id, payload)
        for (const photo of removed) {
          await deleteListingPhoto({
            id: photo.id!,
            listing_id: id,
            storage_path: photo.storage_path || null,
            url: photo.url || null,
            alt: null,
            sort_order: 0
          })
        }
        const newPhotos = photos.filter((photo) => !photo.id)
        await insertListingPhotos(
          newPhotos.map((photo) => ({
            listing_id: id,
            storage_path: photo.storage_path,
            url: photo.url,
            sort_order: photos.indexOf(photo),
            alt: form.title.trim()
          }))
        )
        toast('Listing updated.')
      } else {
        const listingId = await createListing({
          ...payload,
          landlord_id: session.user.id,
          status: 'pending'
        })
        await insertListingPhotos(
          photos.map((photo, index) => ({
            listing_id: listingId,
            storage_path: photo.storage_path,
            url: photo.url,
            sort_order: index,
            alt: form.title.trim()
          }))
        )
        toast('Listing submitted for review. We will approve it shortly.')
      }
      navigate('/dashboard')
    } catch (err) {
      setError(safeError(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader label="Loading your listing…" />

  return (
    <div className="container-x max-w-4xl py-8 lg:py-10">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-green-800 hover:underline"
      >
        <ArrowLeft size={14} /> Back to dashboard
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">
            {editing ? 'Edit listing' : 'New listing'}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-green-950">
            {editing ? 'Update your home' : 'Tell tenants about your home'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Honest details and clear photos get the right tenant faster.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-green-800 ring-1 ring-black/5">
          Step {step} of 4
        </span>
      </div>

      <div className="mt-5 flex gap-1.5">
        {steps.map((label, index) => {
          const number = index + 1
          const complete = number < step
          const active = number === step
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (number < step) {
                  setError('')
                  setStep(number)
                }
              }}
              className={`flex flex-1 flex-col gap-1 rounded-xl px-2 py-2 text-left transition ${
                active ? 'bg-green-600 text-white' : complete ? 'bg-green-50 text-green-800' : 'bg-white text-muted ring-1 ring-black/5'
              }`}
            >
              <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide">
                {complete ? <Check size={12} /> : <span>{number}</span>}
                {label}
              </span>
              <span className={`h-1 rounded-full ${active ? 'bg-gold-300' : complete ? 'bg-green-600' : 'bg-sand'}`} />
            </button>
          )
        })}
      </div>

      <div className="card mt-5 p-5 sm:p-7">
        {step === 1 && (
          <div className="space-y-5">
            <Field label="Listing title" required hint="Example: Sunny 3-bedroom house with borehole in Avondale">
              <input
                className={inputClass}
                value={form.title}
                maxLength={160}
                onChange={(event) => set('title', event.target.value)}
                placeholder="What makes this home worth a look?"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Property type" required>
                <select
                  className={inputClass}
                  value={form.property_type}
                  onChange={(event) => set('property_type', event.target.value)}
                >
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </Field>
              <Field
                label="Suburb or area"
                required
                hint="Choose from the list or type another location."
              >
                <input
                  className={inputClass}
                  list="harare-suburbs"
                  value={form.suburb}
                  onChange={(event) => setSuburb(event.target.value)}
                  placeholder="Start typing your suburb"
                  maxLength={120}
                  required
                />
                <datalist id="harare-suburbs">
                  {HARARE_SUBURBS.map((suburb) => (
                    <option key={suburb} value={suburb} />
                  ))}
                </datalist>
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Monthly rent (USD)" required>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  step="10"
                  value={form.rent}
                  onChange={(event) => set('rent', event.target.value)}
                  placeholder="650"
                />
              </Field>
              <Field label="Deposit (USD)" hint="Enter 0 if there is no deposit.">
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  step="10"
                  value={form.deposit}
                  onChange={(event) => set('deposit', event.target.value)}
                  placeholder="650"
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Bedrooms" required>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="30"
                  value={form.bedrooms}
                  onChange={(event) => set('bedrooms', event.target.value)}
                />
              </Field>
              <Field label="Bathrooms" required>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="30"
                  value={form.bathrooms}
                  onChange={(event) => set('bathrooms', event.target.value)}
                />
              </Field>
              <Field label="Available from">
                <input
                  className={inputClass}
                  type="date"
                  value={form.available_from}
                  onChange={(event) => set('available_from', event.target.value)}
                />
              </Field>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-green-50 px-4 py-3">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-green-600"
                checked={form.furnished}
                onChange={(event) => set('furnished', event.target.checked)}
              />
              <span>
                <span className="block text-sm font-extrabold text-green-950">The home is furnished</span>
                <span className="block text-xs text-muted">Beds, sofa, kitchen equipment and other furniture stay.</span>
              </span>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <Field
              label="Describe the home honestly"
              required
              hint={`${form.description.trim().length} characters, at least 40. Mention condition, water, electricity and anything that needs repair.`}
            >
              <textarea
                className={inputClass}
                rows={6}
                maxLength={8000}
                value={form.description}
                onChange={(event) => set('description', event.target.value)}
                placeholder="The house has three bedrooms, a lounge, a fitted kitchen and a fenced yard. Water is reliable…"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Water source" required hint="e.g. Council water + 5,000L tank">
                <input
                  className={inputClass}
                  value={form.water_source}
                  onChange={(event) => set('water_source', event.target.value)}
                  placeholder="Council + borehole"
                />
              </Field>
              <Field label="Water reliability">
                <input
                  className={inputClass}
                  value={form.water_reliability}
                  onChange={(event) => set('water_reliability', event.target.value)}
                  placeholder="Reliable, borehole backup"
                />
              </Field>
            </div>

            <Field label="Electricity" required hint="e.g. Prepaid meter, solar geyser, no load shedding">
              <input
                className={inputClass}
                value={form.electricity}
                onChange={(event) => set('electricity', event.target.value)}
                placeholder="Prepaid meter + solar geyser"
              />
            </Field>

            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-green-900">Security</p>
              <div className="flex flex-wrap gap-2">
                {SECURITY_OPTIONS.map((option) => (
                  <ToggleChip
                    key={option}
                    active={form.security.includes(option)}
                    onClick={() => toggleArray('security', option)}
                  >
                    {option}
                  </ToggleChip>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-green-900">
                What is included
              </p>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((option) => (
                  <ToggleChip
                    key={option}
                    active={form.amenities.includes(option)}
                    onClick={() => toggleArray('amenities', option)}
                  >
                    {option}
                  </ToggleChip>
                ))}
              </div>
            </div>

            <Field label="House rules" hint="Optional. Pets, subletting, maximum occupants, quiet hours.">
              <textarea
                className={inputClass}
                rows={3}
                value={form.house_rules}
                onChange={(event) => set('house_rules', event.target.value)}
                placeholder="No subletting. Pets considered. Maximum 6 occupants."
              />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-green-950">Photos ({photos.length}/16)</h2>
              <p className="mt-1 text-sm text-muted">
                Add at least 4 clear photos. We compress them to WebP in your browser before upload, so they
                load fast and use less storage.
              </p>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-green-600/25 bg-green-50/50 px-4 py-10 text-center transition hover:border-green-600/50 hover:bg-green-50">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-green-700 shadow-soft">
                {uploading ? <Loader2 size={22} className="animate-spin" /> : <ImagePlus size={22} />}
              </span>
              <span className="text-sm font-extrabold text-green-950">
                {uploading ? 'Compressing and uploading…' : 'Tap to add photos'}
              </span>
              <span className="text-xs text-muted">JPG, PNG or WebP · up to 16 photos</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                disabled={uploading || photos.length >= 16}
                onChange={(event) => {
                  void uploadFiles(event.target.files)
                  event.target.value = ''
                }}
              />
            </label>

            {photos.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((photo, index) => (
                  <div key={photo.id ?? photo.storage_path} className="group relative overflow-hidden rounded-xl bg-sand">
                    <SafeImage src={photo.url} alt={`Photo ${index + 1}`} className="aspect-[4/3] w-full" />
                    <button
                      type="button"
                      onClick={() => void removePhoto(photo)}
                      className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-red-700 shadow-soft transition hover:bg-red-600 hover:text-white"
                      aria-label="Remove photo"
                    >
                      <Trash2 size={14} />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-2 left-2 rounded-full bg-green-900/85 px-2 py-0.5 text-[10px] font-extrabold text-white">
                        Cover photo
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
                <ShieldCheck size={17} className="text-green-600" /> Photo checklist
              </div>
              <p className="mt-1 text-xs text-muted">
                Landlords who show these get more genuine enquiries and fewer time-wasters.
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {PHOTO_GUIDE.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs font-semibold text-green-900">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-green-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <Field
              label="Street address"
              required
              hint="Only signed-in users can see this. The public map shows the approximate suburb pin."
            >
              <input
                className={inputClass}
                value={form.address_line}
                onChange={(event) => set('address_line', event.target.value)}
                placeholder="18 Crowhill Road, Borrowdale"
              />
            </Field>

            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-green-900">
                <MapPin size={13} /> Approximate location
              </p>
              <p className="mb-2 text-xs text-muted">
                Drag the pin or tap the map to the nearest corner. Do not place it on the exact gate.
              </p>
              <div className="overflow-hidden rounded-xl ring-1 ring-black/5">
                <MapPicker
                  lat={form.lat}
                  lng={form.lng}
                  onChange={(lat, lng) => setForm((current) => ({ ...current, lat, lng }))}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-sand p-4">
              <p className="text-xs font-extrabold uppercase tracking-wide text-muted">Review</p>
              <h3 className="mt-1 text-base font-extrabold text-green-950">{form.title || 'Untitled listing'}</h3>
              <p className="text-xs font-semibold text-muted">
                {form.suburb || 'No suburb'}, Harare · {money(form.rent || 0)}/month · {form.bedrooms} bed ·{' '}
                {form.bathrooms} bath · {photos.length} photos
              </p>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink/70">{form.description}</p>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-green-50 px-4 py-3">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-green-600"
                checked={form.pledge}
                onChange={(event) => set('pledge', event.target.checked)}
              />
              <span>
                <span className="block text-sm font-extrabold text-green-950">Honesty pledge</span>
                <span className="block text-xs leading-relaxed text-muted">
                  The photos are of this property, the rent and deposit are correct, and I will not ask for
                  money before a viewing. I understand false listings are removed.
                </span>
              </span>
            </label>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 px-3.5 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-5">
          <button
            type="button"
            onClick={back}
            className="btn-ghost btn-sm"
            disabled={step === 1 || saving}
          >
            <ArrowLeft size={14} /> Back
          </button>
          {step < 4 ? (
            <button type="button" onClick={next} className="btn-primary">
              Continue <ArrowRight size={15} />
            </button>
          ) : (
            <button type="button" onClick={() => void submit()} className="btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Saving…
                </>
              ) : editing ? (
                'Save changes'
              ) : (
                'Submit for review'
              )}
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-muted">
        Need help? WhatsApp the founder on{' '}
        <a className="font-bold text-green-700" href={`https://wa.me/${SITE.founder.whatsapp}`}>
          {SITE.founder.phone}
        </a>
        .
      </p>
    </div>
  )
}

function ToggleChip({
  active,
  onClick,
  children
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
        active
          ? 'bg-green-600 text-white'
          : 'bg-white text-green-900 ring-1 ring-green-900/10 hover:ring-green-600/40'
      }`}
    >
      {active && <Check size={12} />}
      {children}
    </button>
  )
}
