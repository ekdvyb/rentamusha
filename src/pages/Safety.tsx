import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Flag, ShieldCheck, Users } from 'lucide-react'
import { SAFETY_TIPS } from '../lib/content'

const redFlags = [
  'The rent is far below the market for the suburb.',
  'The “landlord” refuses a viewing or says they are out of the country.',
  'They ask for EcoCash before you have seen the house.',
  'They ask you to pay to join a WhatsApp viewing group.',
  'Photos look like a hotel or appear on other websites.',
  'They pressure you to pay today because “someone else wants it”.',
  'They will not share a rates bill, title deed or owner mandate.'
]

const checklist = [
  'View the house in person, in daylight.',
  'Meet the owner or a registered agent and check their code.',
  'Ask for the rates bill or title deed and check the address.',
  'Take photos of the house and the meter readings.',
  'Get a written receipt for every payment.',
  'Keep the landlord’s phone number and your chat history.'
]

export function SafetyPage() {
  return (
    <div className="container-x max-w-4xl py-8 lg:py-12">
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-700">
          <ShieldCheck size={26} />
        </div>
        <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
          Safety guide
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-green-950 sm:text-5xl">
          Check the house before you pay.
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Most owners are straightforward. A few people pretend to manage houses they do not control.
          These checks take ten minutes and can save you a deposit.
        </p>
        <p className="mx-auto mt-3 max-w-2xl rounded-xl bg-green-50 px-4 py-3 text-xs font-semibold text-green-900">
          RentaMusha rule: only the owner or a registered agent with a written mandate may list a
          house. If someone cannot prove that, report the listing.
        </p>
        <div className="mx-auto mt-4 max-w-2xl rounded-2xl bg-green-950 p-5 text-left text-white">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-gold-300">
            Before you send any money
          </p>
          <p className="mt-1 text-sm font-extrabold">Check the agent's phone number or code here.</p>
          <p className="mt-1 text-xs leading-relaxed text-white/65">
            The public check shows whether the agent is verified and linked to an owner. It never
            shows the owner's phone number.
          </p>
          <Link to="/agents" className="btn-gold btn-sm mt-3">
            Check an agent
          </Link>
        </div>

        <div className="mx-auto mt-3 max-w-2xl rounded-2xl bg-white p-5 text-left ring-1 ring-black/5">
          <p className="flex items-center gap-2 text-sm font-extrabold text-green-950">
            <Users size={16} className="text-green-700" /> Landlords: know a good tenant?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            A neighbour can recommend someone privately, with that person's permission. The details
            go to the landlord and our team, never to a public review.
          </p>
          <Link to="/recommend-tenant" className="btn-outline btn-sm mt-3">
            Recommend a tenant
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {SAFETY_TIPS.map((tip) => (
          <div key={tip.title} className="card p-5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-green-50 text-green-700">
              <CheckCircle2 size={18} />
            </div>
            <h2 className="mt-3 text-sm font-extrabold text-green-950">{tip.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">{tip.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-red-800">
            <AlertTriangle size={17} /> Red flags
          </div>
          <ul className="mt-3 space-y-2">
            {redFlags.map((flag) => (
              <li key={flag} className="flex items-start gap-2 text-xs leading-relaxed text-ink/80">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                {flag}
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-green-900">
            <ShieldCheck size={17} /> Before you pay
          </div>
          <ul className="mt-3 space-y-2">
            {checklist.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-ink/80">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-green-600" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-gold-50 p-5 ring-1 ring-gold-400/30">
        <div className="flex items-start gap-3">
          <Flag size={19} className="mt-0.5 shrink-0 text-gold-700" />
          <div>
            <h2 className="text-sm font-extrabold text-gold-900">See something wrong? Report it.</h2>
            <p className="mt-1 text-xs leading-relaxed text-gold-800">
              Every listing has a Report button. Tell us what happened. We review every report and
              remove listings that break the rules. If you have lost money, report the case to the
              Zimbabwe Republic Police as well.
            </p>
            <Link to="/search" className="btn-gold btn-sm mt-3">
              Find a listing to report
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <p className="text-xs text-muted">
          Need to speak to a person? WhatsApp the founder on{' '}
          <a className="font-bold text-green-700" href="https://wa.me/263772527284">
            +263 772 527 284
          </a>
          .
        </p>
      </div>
    </div>
  )
}
