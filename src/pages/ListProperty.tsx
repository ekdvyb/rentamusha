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
  Sparkles,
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
    body: 'See your listings, views and enquiries in one place. Edit the rent or mark a property rented at any time.'
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Protected contact details',
    body: 'Your phone number and exact address are hidden from the public. Tenants sign in before they can contact you.'
  },
  {
    icon: <MessageCircle size={20} />,
    title: 'Direct conversations',
    body: 'Chat inside RentaMusha or share your WhatsApp. Keep every conversation in one place until you choose a tenant.'
  },
  {
    icon: <BadgeCheck size={20} />,
    title: 'A verified profile',
    body: 'Once we confirm your details, your Verified badge helps serious tenants feel confident from the first message.'
  },
  {
    icon: <Smartphone size={20} />,
    title: 'Works on any phone',
    body: 'No app to download. The site is fast, light on data and built for the phones Zimbabweans actually use.'
  },
  {
    icon: <Wallet size={20} />,
    title: 'USD pricing, clearly shown',
    body: 'Rent and deposit are shown in USD with no hidden platform fee added at the end.'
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
    title: 'We review and publish',
    body: 'A human checks the details, then your listing goes live — usually within one working day.'
  },
  {
    title: 'Choose your tenant',
    body: 'Answer enquiries, arrange viewings and mark the property rented when you have found the right person.'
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
      'No. RentaMusha is a listing and messaging platform. Rent and deposits are agreed and paid directly between you and the tenant. We recommend a written lease and a signed receipt for every payment.'
  },
  {
    question: 'Can an agent list on behalf of an owner?',
    answer:
      'Yes. Choose “Registered agent” on your profile and be ready to show the owner’s mandate if we ask. Tenants will see that the listing is managed by an agent.'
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
      'You can still create an account for future properties. When you list, mark the home as rented and it will not appear in tenant searches.'
  },
  {
    question: 'How do you keep tenants safe?',
    answer:
      'Listings are reviewed by a person, contact details are protected, and every listing has a report button. We remove listings that ask for money before a viewing or use photos that do not match the property.'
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
      <section className="relative overflow-hidden border-b border-green-950/10 bg-gradient-to-b from-green-50 via-cream to-cream">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="container-x relative grid gap-10 py-12 lg:grid-cols-[1.05fr_.95fr] lg:items-start lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-green-800 shadow-soft ring-1 ring-green-900/5">
              <Sparkles size={13} className="text-gold-500" /> For Harare landlords
            </span>
            <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-[1.04] tracking-tight text-green-950 sm:text-5xl">
              Rent your property directly.
              <br />
              <span className="text-green-600">Keep the full rent.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              RentaMusha gives your property a professional listing, puts it in front of serious
              tenants, and lets you handle every enquiry yourself. Free during our Harare pilot, with
              no commission when it is rented.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={primaryTarget} className="btn-primary">
                {primaryLabel} <ArrowRight size={15} />
              </Link>
              <button
                type="button"
                onClick={() => scrollTo('callback')}
                className="btn-outline"
              >
                <MessageCircle size={16} /> Request a call back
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
                <Check size={14} className="text-green-600" /> No app needed
              </span>
            </div>

            <div className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
                <KeyRound size={17} className="text-green-700" /> The honest listing checklist
              </div>
              <p className="mt-1 text-xs text-muted">
                Landlords who complete this list get fewer time-wasters and better tenants.
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  'Recent photos of every room',
                  'Accurate rent and deposit',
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
          <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">
            What you get
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
            Everything a good listing needs.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            We built RentaMusha around the questions tenants actually ask: water, electricity,
            security, price and whether the photos are real.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {included.map((item) => (
            <div key={item.title} className="card p-5">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-green-50 text-green-700">
                {item.icon}
              </div>
              <h3 className="mt-3 text-base font-extrabold text-green-950">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-green-950/10 bg-white">
        <div className="container-x py-12 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">
              Simple pricing
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
              Free while we grow. No surprises.
            </h2>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <div className="rounded-[1.75rem] bg-green-950 p-6 text-white lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-gold-300">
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
                  'Human review of every listing'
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
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-100 text-gold-700">
                  <HandHeart size={20} />
                </div>
                <h3 className="mt-3 text-base font-extrabold text-green-950">Optional support</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  If RentaMusha helps you find a good tenant, you can chip in towards hosting and
                  safety checks. Never required, never blocking.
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
            <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">
              How it works
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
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

          <div className="rounded-[1.75rem] bg-sand p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <MapPin size={18} className="text-green-700" /> Built for Harare
            </div>
            <p className="mt-1 text-xs text-muted">
              A pilot focused on doing one city properly before expanding.
            </p>
            <ul className="mt-4 space-y-3 text-sm text-ink/80">
              <li className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-green-600" />
                Suburb-level search across Harare’s rental areas.
              </li>
              <li className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-green-600" />
                Water and electricity notes on every listing — the details tenants ask about first.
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
            <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">
              We can do the first step with you
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
              Not sure where to start?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              Leave your number and we will call or WhatsApp you. We can help you choose the right
              photos, set a fair rent and write a description that attracts serious tenants.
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
          </div>
          <LandlordLeadForm id="callback-form" />
        </div>
      </section>

      <section id="faq" className="container-x py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">FAQ</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
              Questions landlords ask us.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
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
            <p className="text-xs font-extrabold uppercase tracking-wider text-gold-300">
              Your next tenant is looking
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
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
              Request a call back
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
