import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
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
  Users
} from 'lucide-react'
import { fetchFeatured, fetchStats } from '../lib/api'
import { HARARE_SUBURBS, SITE } from '../lib/content'
import { googleAuthEnabled } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import type { ListingPublic } from '../lib/types'
import { LandlordLeadForm } from '../components/LandlordLeadForm'
import { AgentLookupForm } from '../components/AgentLookupForm'
import { ListingCard } from '../components/ListingCard'
import { inputClass } from '../components/ui'

const benefits = [
  {
    icon: <HandHeart size={20} />,
    title: 'Free while we test Harare',
    body: 'No listing fee and no commission. Donations pay for hosting, not for access to tenants.'
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Your number stays private',
    body: 'Only signed-in users can see your phone, WhatsApp and street address.'
  },
  {
    icon: <LayoutDashboard size={20} />,
    title: 'You handle the enquiries',
    body: 'Chat on the site or take it to WhatsApp. Edit the rent or mark the house rented when you are done.'
  },
  {
    icon: <BadgeCheck size={20} />,
    title: 'We check every listing',
    body: 'A person reviews the photos and details before publishing, so tenants know the house is real.'
  }
]

const steps = [
  {
    title: 'Create an account',
    body: `Use your email${googleAuthEnabled ? ' or Google' : ''}. It takes about two minutes.`
  },
  {
    title: 'Add the house',
    body: 'Photos, rent, deposit, water, electricity, security and an approximate map pin.'
  },
  {
    title: 'We check it',
    body: 'We review the listing, usually within one working day, and tell you if something is missing.'
  },
  {
    title: 'Talk to tenants',
    body: 'Enquiries come to you. Choose who views, then mark the house rented.'
  }
]

const checks = [
  'The photos show the actual property',
  'The rent and deposit are realistic',
  'The landlord owns the house or has a written mandate',
  'An agent is registered and linked to that owner',
  'No one asks for money before a viewing'
]

const asks = [
  'Use recent photos, not old ones',
  'Keep the rent and condition accurate',
  'Reply to genuine enquiries',
  'Mark the house rented when it is gone'
]

const faqs = [
  {
    question: 'Is it really free to list?',
    answer:
      'Yes. Listing is free during the Harare pilot, and we do not take a commission when you find a tenant. Optional donations pay for hosting and the time it takes to check listings.'
  },
  {
    question: 'What about agents?',
    answer:
      'You do not need one. List the house yourself and keep the commission. A registered agent may list for the owner, but only with a written mandate. Agents register at /#/agents, and tenants can check the code before they call. We remove listings from people who cannot prove they manage the property.'
  },
  {
    question: 'Should I pay to view a house?',
    answer:
      'No. Do not pay a viewing fee, a group fee or a deposit before you have stood inside the house. Check the agent first, meet at the property in daylight and get a written receipt for any payment.'
  },
  {
    question: 'Who can see my phone number?',
    answer:
      'Only signed-in users, and only when they open your listing. The public sees the suburb and an approximate map pin, never your street address.'
  },
  {
    question: 'How long does approval take?',
    answer:
      'Most listings are checked within one working day. If something is unclear, we will contact you instead of rejecting it without an explanation.'
  },
  {
    question: 'What photos do I need?',
    answer:
      'At least four: the front of the house, lounge, kitchen, a bedroom and the bathroom. Add the yard, water tank and any repairs so tenants know what they are coming to see.'
  },
  {
    question: 'Can I list more than one house?',
    answer:
      'Yes. Add as many properties as you manage from one dashboard. Each listing has its own photos, price and availability.'
  },
  {
    question: 'Can I recommend a tenant?',
    answer:
      'Yes. If you know someone looking for a home, use /#/recommend-tenant. With their permission, you can send their details privately to the landlord and our team. It is not a public review.'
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
  const [heroPanel, setHeroPanel] = useState<'agent' | 'callback'>('agent')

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
        <div className="pointer-events-none absolute -right-32 -top-40 h-[30rem] w-[30rem] rounded-full bg-gold-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 left-1/4 h-96 w-96 rounded-full bg-green-400/10 blur-3xl" />

        <div className="container-x relative grid gap-10 py-12 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-12 lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-300/25 bg-white/5 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-gold-200">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-300" />
              Harare rentals, direct
            </div>

            <h1 className="mt-5 max-w-2xl font-display text-[2.65rem] font-semibold leading-[1.02] text-white sm:text-5xl lg:text-[4rem]">
              See the house.
              <br />
              Know who shows it.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              List or find a home without viewing fees, secret markups or dubious WhatsApp groups.
              Every agent is registered, tied to an owner and checked before they get a badge.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={primaryTarget} className="btn-gold">
                {primaryLabel} <ArrowRight size={15} />
              </Link>
              <Link
                to="/agents"
                className="btn border border-white/20 text-white hover:bg-white/10"
              >
                <ShieldCheck size={16} /> Check an agent
              </Link>
              <button
                type="button"
                onClick={() => {
                  setHeroPanel('callback')
                  scrollTo('callback')
                }}
                className="btn border border-white/20 text-white hover:bg-white/10"
              >
                <MessageCircle size={16} /> Get help listing
              </button>
            </div>

            <div className="mt-7 grid gap-2.5 text-xs font-bold text-white/70 sm:grid-cols-3">
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-gold-300" /> No viewing fees
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-gold-300" /> Owner mandate checked
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-gold-300" /> Your number stays private
              </span>
            </div>

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-gold-300/25 bg-white/5 px-4 py-3 text-xs leading-relaxed text-white/70">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-gold-300" />
              <span>
                <strong className="font-extrabold text-white">Owner first.</strong> Only the owner or
                a registered agent with a written mandate may list a house. Dubious middlemen and
                hidden fees have no place here.
              </span>
            </div>

            <p className="mt-6 text-xs font-semibold text-white/45">
              Selling instead?{' '}
              <Link to="/sell-your-home" className="text-gold-200 underline underline-offset-2">
                Register your house for sale
              </Link>
            </p>
          </div>

          <div id="callback" className="relative scroll-mt-24">
            <div className="absolute -inset-3 rounded-[34px] border border-white/10" />
            <div className="relative rounded-[26px] border border-white/10 bg-white/5 p-2.5 shadow-2xl backdrop-blur">
              <div className="flex gap-1 rounded-full bg-green-950/60 p-1">
                <button
                  type="button"
                  onClick={() => setHeroPanel('agent')}
                  className={`flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
                    heroPanel === 'agent' ? 'bg-gold-400 text-green-950' : 'text-white/65 hover:text-white'
                  }`}
                >
                  Check an agent
                </button>
                <button
                  type="button"
                  onClick={() => setHeroPanel('callback')}
                  className={`flex-1 rounded-full px-3 py-2 text-xs font-extrabold transition ${
                    heroPanel === 'callback'
                      ? 'bg-gold-400 text-green-950'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  Get a callback
                </button>
              </div>

              <div className="mt-2 rounded-[22px] bg-cream p-3.5 text-green-950 sm:p-4">
                {heroPanel === 'agent' ? (
                  <AgentLookupForm compact />
                ) : (
                  <LandlordLeadForm id="hero-callback" />
                )}
              </div>
            </div>

            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl bg-gold-400 px-4 py-3 text-green-950 shadow-lift sm:block">
              <p className="text-[10px] font-extrabold uppercase tracking-wide">Never pay to view</p>
              <p className="text-xs font-bold">Meet at the house first.</p>
            </div>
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
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
            Why list here
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
            A listing page, a dashboard, and no middleman.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            You add the photos and details. We check them before they go live. Tenants contact you
            directly, and you decide who gets the keys.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="card p-5">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-green-50 text-green-700">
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
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              How it works
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              From empty house to signed tenant.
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

          <div className="rounded-2xl bg-cream p-6 ring-1 ring-black/5 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <KeyRound size={18} className="text-green-700" /> What your listing includes
            </div>
            <ul className="mt-4 grid gap-2.5">
              {[
                'Up to 16 photos, compressed in your browser',
                'Rent, deposit and available-from date',
                'Water, electricity and security notes',
                'Approximate map pin, with the street address kept private',
                'Chat with signed-in tenants',
                'Edit or mark rented at any time'
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm font-semibold text-green-900">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-green-600" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl bg-green-950 px-4 py-3 text-white">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-gold-300">
                What we will not do
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/65">
                We will not charge you to list, take a cut of the rent, or sell your number. If that
                changes, we will tell you before it does.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card p-6 sm:p-7">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <ShieldCheck size={18} className="text-green-700" /> What we check before publishing
            </div>
            <p className="mt-1 text-xs text-muted">
              A person reviews every listing. These are the four things we look at first.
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
              Clear listings save time for you and for the tenant.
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

      <section id="owner-first" className="scroll-mt-24 border-y border-green-950/10 bg-green-950 text-white">
        <div className="container-x grid gap-8 py-12 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-300">
              Owner first
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              We cut out dubious middlemen.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              Some agents do a good job. Some take a mandate, add a secret fee and leave tenants
              chasing someone who does not own the house. RentaMusha is built around the owner.
            </p>
            <Link to="/agents" className="btn-gold btn-sm mt-5">
              Check or register an agent <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ['Owner or written mandate', 'We ask who controls the property before we publish.'],
              ['Agent code in public', 'Tenants check the phone number or code before they call.'],
              ['No viewing fees', 'Paying to join a WhatsApp group is not how this works.']
            ].map(([title, body]) => (
              <div key={title} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <BadgeCheck size={18} className="text-gold-300" />
                <h3 className="mt-3 text-sm font-extrabold">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-white/60">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-10 lg:py-12">
        <div className="grid gap-5 rounded-3xl bg-gold-50 p-5 ring-1 ring-gold-400/30 sm:p-7 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-800">
              Do not lose your deposit
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-green-950 sm:text-3xl">
              The WhatsApp group trap.
            </h2>
          </div>
          <div>
            <p className="text-sm leading-relaxed text-ink/75">
              If someone asks for money to join a group, book a viewing or reserve a house you have
              not seen, stop. Check the agent in the registry, ask for the owner mandate and meet at
              the property in daylight.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/agents" className="btn-primary btn-sm">
                Check an agent <ArrowRight size={14} />
              </Link>
              <Link to="/safety" className="btn-outline btn-sm">
                Safety guide <AlertTriangle size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-green-950/10 bg-sand/60">
        <div className="container-x grid gap-8 py-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              For tenants
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              Looking for a house?
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              Browse Harare listings by suburb, rent and bedrooms. See the water and electricity
              notes before you call. Contact is free, but you need an account so landlords know who
              they are talking to.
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
              Start with the suburb and your budget. You can refine the rest on the next page.
            </p>
          </form>
        </div>
      </section>

      <section className="container-x py-10 lg:py-12">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-green-50 px-5 py-5 ring-1 ring-green-900/10 sm:flex-row sm:items-center sm:px-7">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              Know someone looking for a home?
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-green-950">
              Recommend a good tenant privately.
            </h2>
            <p className="mt-1 text-sm text-green-900/70">
              Neighbours can vouch for someone they know, with permission. Nothing is published as a
              public review.
            </p>
          </div>
          <Link to="/recommend-tenant" className="btn-primary shrink-0">
            <Users size={15} /> Recommend a tenant <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="container-x pb-12">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-green-950 px-5 py-5 text-white sm:flex-row sm:items-center sm:px-7">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-300">
              Selling instead of renting?
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              We are opening a for-sale section in Harare.
            </h2>
            <p className="mt-1 text-sm text-white/65">
              Register your house now and we will call you before it opens.
            </p>
          </div>
          <Link to="/sell-your-home" className="btn-gold shrink-0">
            Sell your home <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-x pb-12 lg:pb-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
                Recently added
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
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
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">FAQ</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              Straight answers for landlords.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Still unsure? WhatsApp the founder. A real person replies.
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
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-300">
              Ready when you are
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              Fill the house with the right tenant.
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/65">
              Create a free listing in a few minutes, or ask us to call you and we will help you set
              it up.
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
              Ask us to call you
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
