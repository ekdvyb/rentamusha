import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  HandHeart,
  KeyRound,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users
} from 'lucide-react'
import { fetchFeatured, fetchStats } from '../lib/api'
import { HARARE_SUBURBS, SITE } from '../lib/content'
import { googleAuthEnabled } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { ListingPublic } from '../lib/types'
import { LandlordLeadForm } from '../components/LandlordLeadForm'
import { ListingCard } from '../components/ListingCard'
import { inputClass } from '../components/ui'

const benefits = [
  {
    icon: <HandHeart size={20} />,
    title: 'Zero commission',
    body: 'List for free and keep the full rent. RentaMusha is donation-supported, not agent-supported.'
  },
  {
    icon: <LayoutDashboard size={20} />,
    title: 'You stay in control',
    body: 'Review every enquiry, choose who views, and take the listing down the moment it is rented.'
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Contact details protected',
    body: 'Your phone number and exact address are hidden from the public. Tenants sign in first.'
  },
  {
    icon: <BadgeCheck size={20} />,
    title: 'Serious enquiries',
    body: 'Every listing is reviewed by a human. Honest photos and clear details attract the right tenant.'
  }
]

const steps = [
  {
    title: 'Create your free account',
    body: `Sign up with ${googleAuthEnabled ? 'email or Google' : 'email'}. It takes about two minutes and costs nothing.`
  },
  {
    title: 'Add your property',
    body: 'Add photos, rent, deposit, water and electricity notes, security and an approximate map pin.'
  },
  {
    title: 'We review it',
    body: 'A real person checks the listing before it goes live — usually within one working day.'
  },
  {
    title: 'Chat and choose',
    body: 'Tenants contact you through the site or WhatsApp. Mark the property rented in one tap.'
  }
]

const checks = [
  'Ownership or a valid agent mandate',
  'Photos that match the actual property',
  'A realistic rent and deposit',
  'No requests for money before a viewing'
]

const asks = [
  'Use recent photos of the real property',
  'Keep the rent, deposit and condition accurate',
  'Reply to genuine enquiries within 48 hours',
  'Mark the home rented as soon as it is taken'
]

const faqs = [
  {
    question: 'Is it really free to list?',
    answer:
      'Yes. Listing is free during our Harare pilot, and there is no commission when you find a tenant. RentaMusha is supported by optional donations, not by charging landlords.'
  },
  {
    question: 'Do I need an agent?',
    answer:
      'No. You can list and manage the property yourself. If a registered agent manages it, they can create an agent account and list on your behalf with your mandate.'
  },
  {
    question: 'Who can see my phone number?',
    answer:
      'Only signed-in users can see your contact details, and only when they open your listing. The public sees the suburb and an approximate map pin, never your exact address.'
  },
  {
    question: 'How long does approval take?',
    answer:
      'Most listings are reviewed within one working day. If something is unclear, we will contact you instead of rejecting it silently.'
  },
  {
    question: 'What photos do I need?',
    answer:
      'At least four clear photos: the front of the property, lounge, kitchen, bedroom and bathroom. Add the yard, water tank or any repairs so tenants know exactly what to expect.'
  },
  {
    question: 'Can I list more than one property?',
    answer:
      'Yes. Add as many properties as you manage from one landlord dashboard. Each listing has its own photos, price and availability.'
  }
]

export function HomePage() {
  const navigate = useNavigate()
  const { session, profile } = useAuth()
  const [suburb, setSuburb] = useState('')
  const [maxRent, setMaxRent] = useState('')
  const [beds, setBeds] = useState('')
  const [featured, setFeatured] = useState<ListingPublic[]>([])
  const [stats, setStats] = useState({ homes: 0, landlords: 0 })

  useEffect(() => {
    fetchFeatured(3).then(setFeatured).catch(() => undefined)
    fetchStats().then(setStats).catch(() => undefined)
  }, [])

  const isLandlord = profile?.role === 'landlord' || profile?.role === 'admin'
  const primaryTarget = session && isLandlord ? '/dashboard/new' : '/login?mode=signup&role=landlord'
  const primaryLabel = session && isLandlord ? 'Add a property' : 'List your property free'

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function search(event: React.FormEvent) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (suburb.trim()) params.set('suburb', suburb.trim())
    if (maxRent) params.set('maxRent', maxRent)
    if (beds) params.set('bedrooms', beds)
    navigate(`/search${params.size ? `?${params.toString()}` : ''}`)
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-green-950 text-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-gold-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-green-500/20 blur-3xl" />

        <div className="container-x relative grid gap-10 py-12 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-14 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-extrabold text-gold-200 backdrop-blur">
              <Sparkles size={13} /> Harare landlord pilot · Free listings
            </span>
            <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-5xl lg:text-[3.6rem]">
              List your property.
              <br />
              Keep the <span className="text-gold-300">full rent.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              RentaMusha connects Harare landlords directly with serious tenants. Post your property
              free, review enquiries yourself, and pay zero commission when it is rented.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={primaryTarget} className="btn-gold">
                {primaryLabel} <ArrowRight size={15} />
              </Link>
              <button
                type="button"
                onClick={() => scrollTo('callback')}
                className="btn border border-white/20 text-white hover:bg-white/10"
              >
                <MessageCircle size={16} /> Request a call back
              </button>
            </div>

            <div className="mt-7 grid gap-2.5 text-xs font-bold text-white/70 sm:grid-cols-3">
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-gold-300" /> No listing fees
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-gold-300" /> No agent commission
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-gold-300" /> Human-reviewed listings
              </span>
            </div>

            <p className="mt-6 text-xs font-semibold text-white/45">
              Already listing with an agent? You can still use RentaMusha to reach tenants directly.
            </p>
          </div>

          <div className="lg:pl-4">
            <LandlordLeadForm />
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="container-x flex flex-wrap items-center gap-x-6 gap-y-2 py-4 text-[11px] font-bold uppercase tracking-wider text-white/45">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-gold-300" /> Built for Harare
            </span>
            <span className="hidden h-3 w-px bg-white/15 sm:block" />
            <span>Avondale · Borrowdale · Mount Pleasant · Greendale · Waterfalls</span>
            <span className="ml-auto hidden items-center gap-1.5 sm:flex">
              <Smartphone size={13} className="text-gold-300" /> Works on any phone
            </span>
          </div>
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">
            Why landlords choose RentaMusha
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
            A simpler way to fill a vacant property.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            No middleman games, no hidden fees, and no paying to “boost” a listing. Just a clean,
            professional page for your property and a direct line to tenants.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="card p-5">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-green-50 text-green-700">
                {benefit.icon}
              </div>
              <h3 className="mt-3 text-base font-extrabold text-green-950">{benefit.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{benefit.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 border-y border-green-950/10 bg-white">
        <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_.85fr] lg:items-center lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">How it works</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
              From vacant to rented in four steps.
            </h2>
            <div className="mt-6 space-y-4">
              {steps.map((step, index) => (
                <div key={step.title} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green-600 text-sm font-extrabold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-green-950">{step.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={primaryTarget} className="btn-primary">
                {primaryLabel} <ArrowRight size={15} />
              </Link>
              <button type="button" onClick={() => scrollTo('callback')} className="btn-outline">
                Ask us to help
              </button>
            </div>
          </div>

          <div className="rounded-[1.75rem] bg-cream p-6 ring-1 ring-black/5 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <KeyRound size={18} className="text-green-700" /> What your listing includes
            </div>
            <ul className="mt-4 grid gap-2.5">
              {[
                'Up to 16 photos, compressed for fast loading',
                'Rent, deposit and available-from date',
                'Water source, electricity and security notes',
                'Approximate map pin — exact address stays private',
                'Direct chat with signed-in tenants',
                'One-tap “mark as rented” when you are done'
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm font-semibold text-green-900">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-green-600" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl bg-green-950 px-4 py-3 text-white">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-gold-300">
                Landlord promise
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/70">
                No paywall, no commission and no selling your contact details. If we ever change
                that, we will tell you first.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card p-6 sm:p-7">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <ShieldCheck size={18} className="text-green-700" /> What we check before it goes live
            </div>
            <p className="mt-1 text-xs text-muted">
              A human reviews every listing so tenants can trust what they see.
            </p>
            <ul className="mt-4 space-y-2.5">
              {checks.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink/80">
                  <Check size={15} className="mt-0.5 shrink-0 text-green-600" /> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6 sm:p-7">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <Users size={18} className="text-green-700" /> What we ask of landlords
            </div>
            <p className="mt-1 text-xs text-muted">
              Clear standards keep the marketplace useful for everyone.
            </p>
            <ul className="mt-4 space-y-2.5">
              {asks.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink/80">
                  <Check size={15} className="mt-0.5 shrink-0 text-green-600" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-green-950/10 bg-sand/60">
        <div className="container-x grid gap-8 py-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">For tenants</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
              Looking for a home instead?
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              Browse honest listings across Harare, see the water and electricity notes, and contact
              the landlord directly. Free to use, no agent fees.
            </p>
            {stats.homes > 0 && (
              <p className="mt-3 text-xs font-extrabold text-green-800">
                {stats.homes} {stats.homes === 1 ? 'home' : 'homes'} live now
                {stats.landlords > 0 ? ` · ${stats.landlords} landlords` : ''}
              </p>
            )}
            <Link to="/search" className="btn-outline btn-sm mt-4">
              Browse all homes <ArrowRight size={14} />
            </Link>
          </div>

          <form onSubmit={search} className="rounded-2xl bg-white p-3 shadow-lift ring-1 ring-black/5">
            <div className="grid gap-2 sm:grid-cols-[1.3fr_.9fr_.8fr_auto]">
              <label className="relative block">
                <span className="sr-only">Suburb</span>
                <MapPin
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-green-600"
                />
                <input
                  className={`${inputClass} pl-9`}
                  list="home-suburbs"
                  value={suburb}
                  onChange={(event) => setSuburb(event.target.value)}
                  placeholder="Suburb, e.g. Avondale"
                />
                <datalist id="home-suburbs">
                  {HARARE_SUBURBS.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </label>
              <label>
                <span className="sr-only">Maximum rent</span>
                <select
                  className={inputClass}
                  value={maxRent}
                  onChange={(event) => setMaxRent(event.target.value)}
                >
                  <option value="">Any budget</option>
                  <option value="300">Up to $300</option>
                  <option value="500">Up to $500</option>
                  <option value="800">Up to $800</option>
                  <option value="1200">Up to $1,200</option>
                  <option value="2000">Up to $2,000</option>
                </select>
              </label>
              <label>
                <span className="sr-only">Bedrooms</span>
                <select
                  className={inputClass}
                  value={beds}
                  onChange={(event) => setBeds(event.target.value)}
                >
                  <option value="">Any beds</option>
                  <option value="1">1+ bed</option>
                  <option value="2">2+ beds</option>
                  <option value="3">3+ beds</option>
                  <option value="4">4+ beds</option>
                </select>
              </label>
              <button className="btn-primary sm:px-5" type="submit">
                <Search size={17} />
                <span className="sm:hidden lg:inline">Search</span>
              </button>
            </div>
            <p className="mt-2 px-1 text-[11px] text-muted">
              Tip: start with the suburb and your budget. You can refine everything on the next page.
            </p>
          </form>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-x py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">
                Recently added
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
                Homes on RentaMusha
              </h2>
            </div>
            <Link to="/search" className="btn-outline btn-sm">
              See all homes <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      <section id="faq" className="scroll-mt-24 border-t border-green-950/10 bg-white">
        <div className="container-x grid gap-8 py-12 lg:grid-cols-[.8fr_1.2fr] lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">FAQ</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
              Straight answers for landlords.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Still unsure? WhatsApp the founder directly — a real person replies.
            </p>
            <a
              href={`https://wa.me/${SITE.founder.whatsapp}?text=${encodeURIComponent(
                'Hi, I have a question about listing my property on RentaMusha.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline btn-sm mt-4"
            >
              <MessageCircle size={14} /> {SITE.founder.phone}
            </a>
          </div>

          <div className="divide-y divide-black/5">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-3.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-green-950">
                  {faq.question}
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-green-50 text-green-700 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 pr-8 text-sm leading-relaxed text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-green-950 text-white">
        <div className="container-x flex flex-col items-start justify-between gap-5 py-10 sm:flex-row sm:items-center lg:py-12">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-gold-300">
              Ready when you are
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Fill your property with the right tenant.
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/65">
              Create a free listing in minutes, or ask us to call you and we will help you set it up.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to={primaryTarget} className="btn-gold">
              {primaryLabel} <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              onClick={() => scrollTo('callback')}
              className="btn border border-white/20 text-white hover:bg-white/10"
            >
              Request a call back
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
