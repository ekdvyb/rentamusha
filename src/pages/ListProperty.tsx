import { Link } from 'react-router-dom'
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
  ShieldCheck,
  Smartphone,
  Users,
  Wallet
} from 'lucide-react'
import { useAuth } from '../lib/auth'
import { SITE } from '../lib/content'
import { googleAuthEnabled } from '../lib/supabase'
import { LandlordLeadForm } from '../components/LandlordLeadForm'

const included = [
  {
    icon: <LayoutDashboard size={20} />,
    title: 'A landlord dashboard',
    body: 'See views, edit the rent, renew the listing or mark the house rented from one page.'
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Private contact details',
    body: 'Your phone number and street address are hidden from the public. Signed-in tenants can see them.'
  },
  {
    icon: <MessageCircle size={20} />,
    title: 'Chat and WhatsApp',
    body: 'Keep enquiries in one place, or send the tenant to WhatsApp. You choose how they reach you.'
  },
  {
    icon: <BadgeCheck size={20} />,
    title: 'A verified badge',
    body: 'We verify landlords after a short call. The badge appears on your listings.'
  },
  {
    icon: <Smartphone size={20} />,
    title: 'Works on any phone',
    body: 'No app to download. The site is light on data and built for the phones people actually use.'
  },
  {
    icon: <Wallet size={20} />,
    title: 'USD pricing',
    body: 'Rent and deposit are shown in USD. We do not add a platform fee at the end.'
  }
]

const steps = [
  {
    title: 'Create your account',
    body: `Sign up with ${googleAuthEnabled ? 'email or Google' : 'email'}, add your name and a phone number tenants can reach you on.`
  },
  {
    title: 'Add the property',
    body: 'Tell us the suburb, rent, deposit, bedrooms, water and electricity setup. Add at least four recent photos.'
  },
  {
    title: 'We check and publish',
    body: 'A person reviews the details, then the listing goes live, usually within one working day.'
  },
  {
    title: 'Choose your tenant',
    body: 'Answer enquiries, arrange viewings and mark the house rented when you have found the right person.'
  }
]

const faqs = [
  {
    question: 'What does it cost?',
    answer:
      'Nothing during the Harare pilot. There is no listing fee and no commission when you find a tenant. Optional donations keep the site running for everyone.'
  },
  {
    question: 'Do you collect rent or deposits?',
    answer:
      'No. RentaMusha is a listing and messaging platform. Rent and deposits are agreed and paid directly between you and the tenant. Use a written lease and a signed receipt for every payment.'
  },
  {
    question: 'Can an agent list on behalf of an owner?',
    answer:
      'Only with a written mandate. Choose “Registered agent” on your profile, register at /#/agents and be ready to show the owner’s mandate. Tenants can check your code before they call. We remove listings from people who cannot prove they manage the property. Owners can list themselves for free and keep the commission.'
  },
  {
    question: 'Who sees my exact address?',
    answer:
      'Only signed-in users, and only when they open your listing. The public map shows an approximate pin in your suburb, not your gate.'
  },
  {
    question: 'How many photos can I add?',
    answer:
      'Up to 16 per property. We compress them to WebP in your browser before upload, so the listing loads quickly without using your data allowance.'
  },
  {
    question: 'Can I remove a listing?',
    answer:
      'Yes. Mark it as rented to hide it from search while keeping the record, or delete it entirely from your dashboard. You are always in control.'
  },
  {
    question: 'What if I already have a tenant?',
    answer:
      'You can still create an account for future properties. When you list, mark the house as rented and it will not appear in tenant searches.'
  },
  {
    question: 'How do you keep tenants safe?',
    answer:
      'We check listings before they go live, keep contact details behind a sign-in, and put a report button on every listing. We remove listings that ask for money before a viewing or use photos that do not match the property.'
  }
]

export function ListPropertyPage() {
  const { session, profile } = useAuth()
  const isLandlord = profile?.role === 'landlord' || profile?.role === 'admin'
  const primaryTarget = session && isLandlord ? '/dashboard/new' : '/login?mode=signup&role=landlord'
  const primaryLabel = session && isLandlord ? 'Add a property' : 'Create a free listing'

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div>
      <section className="relative overflow-hidden border-b border-green-950/10 bg-green-50/60">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="container-x relative grid gap-10 py-12 lg:grid-cols-[1.05fr_.95fr] lg:items-start lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              For Harare landlords
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-[1.04] text-green-950 sm:text-5xl">
              Rent your house without handing over a commission.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Add the property, add photos, set the rent. We check the listing, then tenants contact
              you directly. Free during the Harare pilot.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={primaryTarget} className="btn-primary">
                {primaryLabel} <ArrowRight size={15} />
              </Link>
              <button type="button" onClick={() => scrollTo('callback')} className="btn-outline">
                <MessageCircle size={16} /> Ask us to call you
              </button>
            </div>

            <div className="mt-7 grid gap-2.5 text-xs font-bold text-green-900/70 sm:grid-cols-3">
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-green-600" /> Free to list
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-green-600" /> No commission
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-green-600" /> No hidden fees
              </span>
            </div>

            <div className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
                <KeyRound size={17} className="text-green-700" /> What makes a listing work
              </div>
              <p className="mt-1 text-xs text-muted">
                Complete this list and you get fewer time-wasters and better enquiries.
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  'Recent photos of every room',
                  'The real rent and deposit',
                  'Water and electricity notes',
                  'Security and access details',
                  'Available-from date',
                  'Any repairs or faults'
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs font-semibold text-green-900">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-green-600" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:pl-4">
            <LandlordLeadForm id="callback-hero" />
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-white/70 px-4 py-3 text-xs text-muted ring-1 ring-black/5">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-green-700" />
              <p>
                Prefer to set it up yourself? Create an account and add the property in about five
                minutes. You can edit everything later.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
            What you get
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
            Everything a good listing needs.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            We built RentaMusha around the questions tenants actually ask: water, electricity,
            security, price and whether the photos are real.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {included.map((item) => (
            <div key={item.title} className="card p-5">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-green-50 text-green-700">
                {item.icon}
              </div>
              <h3 className="mt-3 text-base font-extrabold text-green-950">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="owner-first" className="scroll-mt-24 border-y border-green-950/10 bg-green-950 text-white">
        <div className="container-x py-12 lg:py-16">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-300">
            Owner first
          </p>
          <h2 className="mt-2 max-w-2xl font-display text-3xl font-semibold sm:text-4xl">
            No dubious middlemen between you and your tenant.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65">
            List the house yourself and keep the commission. If you are a registered agent with a
            real mandate, you are welcome, but we will ask to see it. No secret markups, no fake
            ownership claims and no rent collected by a third party.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold text-white/75">
            {['Owner or written mandate', 'No hidden markups', 'Rent paid direct to the owner'].map(
              (item) => (
                <span key={item} className="rounded-full bg-white/10 px-3 py-1.5">
                  {item}
                </span>
              )
            )}
          </div>
          <Link to="/agents" className="btn-gold btn-sm mt-6">
            See the agent registry <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="border-y border-green-950/10 bg-white">
        <div className="container-x py-12 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              Pricing
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              Free while we test Harare.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              No listing fee, no commission and no charge when a tenant signs. If that changes, we
              will tell you before you list.
            </p>
          </div>

          <div className="mt-7 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl bg-green-950 p-6 text-white lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-300">
                  Landlord plan
                </p>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white/70">
                  Pilot pricing
                </span>
              </div>
              <p className="mt-3 text-4xl font-extrabold tracking-tight">
                Free<span className="text-base font-bold text-white/50"> to list</span>
              </p>
              <p className="mt-1 text-sm text-white/65">
                No listing fee. No commission. No charge when a tenant signs.
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {[
                  'Unlimited enquiries',
                  'Up to 16 photos per property',
                  'Direct chat and WhatsApp',
                  'Mark rented in one tap',
                  'Verified landlord badge',
                  'A person checks every listing'
                ].map((item) => (
                  <span key={item} className="flex items-start gap-2 text-sm font-semibold text-white/85">
                    <Check size={15} className="mt-0.5 shrink-0 text-gold-300" /> {item}
                  </span>
                ))}
              </div>
              <Link to={primaryTarget} className="btn-gold mt-6">
                {primaryLabel} <ArrowRight size={15} />
              </Link>
            </div>

            <div className="card flex flex-col justify-between p-6">
              <div>
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-gold-100 text-gold-700">
                  <HandHeart size={20} />
                </div>
                <h3 className="mt-3 text-base font-extrabold text-green-950">Optional support</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  If RentaMusha helps you find a tenant, you can chip in towards hosting and safety
                  checks. It is never required and never blocks a listing.
                </p>
              </div>
              <Link to="/support" className="btn-outline btn-sm mt-5">
                How donations work
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_.85fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              How it works
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              Your listing, live in about a day.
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
          </div>

          <div className="rounded-2xl bg-sand p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <MapPin size={18} className="text-green-700" /> Built for Harare
            </div>
            <p className="mt-1 text-xs text-muted">
              One city first. We would rather do Harare properly than spread thin.
            </p>
            <ul className="mt-4 space-y-3 text-sm text-ink/80">
              <li className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-green-600" />
                Suburb-level search across Harare’s rental areas.
              </li>
              <li className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-green-600" />
                Water and electricity notes on every listing, because tenants ask about them first.
              </li>
              <li className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-green-600" />
                WhatsApp-friendly contact for landlords and tenants.
              </li>
              <li className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-green-600" />
                Low-data pages and no app download.
              </li>
            </ul>
            <div className="mt-5 rounded-xl bg-white px-4 py-3 text-xs font-semibold text-green-900 ring-1 ring-black/5">
              <Users size={15} className="mr-1.5 inline text-green-700" />
              Tenants sign in before seeing your number. That one step cuts out most casual
              time-wasters.
            </div>
          </div>
        </div>
      </section>

      <section id="callback" className="scroll-mt-24 border-y border-green-950/10 bg-white">
        <div className="container-x grid gap-8 py-12 lg:grid-cols-[.9fr_1.1fr] lg:items-start lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              We can do the first step with you
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              Not sure what to write?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Leave your number and we will call or WhatsApp you. We can help with the photos, a
              realistic rent and a description that answers the questions tenants ask.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-ink/80">
              {[
                'A quick call at a time that suits you',
                'Help with photos and pricing',
                'No obligation to list',
                'A real person, not a call centre'
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-green-600" /> {item}
                </li>
              ))}
            </ul>
            <a
              href={`https://wa.me/${SITE.founder.whatsapp}?text=${encodeURIComponent(
                'Hi, I would like help listing my property on RentaMusha.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline btn-sm mt-5"
            >
              <MessageCircle size={14} /> WhatsApp {SITE.founder.phone}
            </a>
            <div className="mt-5 text-sm text-muted">
              Selling instead?{' '}
              <Link to="/sell-your-home" className="font-bold text-green-700 hover:underline">
                Register your house for sale
              </Link>
              .
            </div>
          </div>
          <LandlordLeadForm id="callback-form" />
        </div>
      </section>

      <section id="faq" className="container-x py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">FAQ</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              Questions landlords ask.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              If your question is not here, WhatsApp the founder. We answer personally.
            </p>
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
              Your next tenant is looking
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              Put your property on RentaMusha today.
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/65">
              Free during the Harare pilot. No commission. You stay in control.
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
