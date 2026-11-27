import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  FileCheck2,
  HandCoins,
  KeyRound,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users
} from 'lucide-react'
import { SITE } from '../lib/content'
import { SellerLeadForm } from '../components/SellerLeadForm'

const reasons = [
  {
    icon: <HandCoins size={20} />,
    title: 'No estate agent commission',
    body: 'You set the asking price and keep the proceeds. There is no commission to add on top of the sale price.'
  },
  {
    icon: <MessageCircle size={20} />,
    title: 'Talk to buyers directly',
    body: 'Enquiries come to you. You arrange the viewing, answer the questions and decide which offer to take.'
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Your details stay private',
    body: 'Your street address and phone number are hidden from the public. Signed-in buyers can request a viewing.'
  }
]

const steps = [
  {
    title: 'Register your house',
    body: 'Tell us the suburb, the asking price and when you want to sell. A rough figure is fine.'
  },
  {
    title: 'We call you',
    body: 'We check the basics, explain how the for-sale section will work and help you prepare the listing.'
  },
  {
    title: 'We publish the listing',
    body: 'Photos, price, title status and viewing arrangements. We check it before it goes live.'
  },
  {
    title: 'You choose the buyer',
    body: 'Buyers contact you through the site. You handle viewings and negotiate directly.'
  }
]

const checklist = [
  'Recent photos of the house and yard',
  'The asking price, or a range you are comfortable with',
  'Title deed or rates bill in the owner’s name',
  'Whether there are tenants in the property',
  'Any repairs, extensions or caveats',
  'The best times for viewings'
]

const faqs = [
  {
    question: 'Is the for-sale section live yet?',
    answer:
      'Not yet. We are building it now. Registering your house puts you on the list, and we will call you before it opens. Nothing is published until you approve the listing.'
  },
  {
    question: 'What does it cost to sell through RentaMusha?',
    answer:
      'There is no listing fee and no commission during the pilot. We plan to keep the for-sale section free while we test it in Harare. If that changes, we will tell you before you list.'
  },
  {
    question: 'Do I still need a lawyer or conveyancer?',
    answer:
      'Yes. RentaMusha is not a law firm and does not handle transfers. You still need a registered conveyancer to prepare the agreement of sale and transfer the title.'
  },
  {
    question: 'Can I use an estate agent as well?',
    answer:
      'Yes, as long as you are not tied to an exclusive mandate that prevents you from selling privately. Check your agreement before you register.'
  },
  {
    question: 'Who sees my address and phone number?',
    answer:
      'Only signed-in users can see your contact details. The public sees the suburb and an approximate map area, not your gate. You can remove the listing at any time.'
  },
  {
    question: 'What if I decide to rent it out instead?',
    answer:
      'You can switch to a rental listing at any time. The landlord page explains how rentals work and what tenants look for.'
  }
]

export function SellHomePage() {
  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div>
      <section className="relative overflow-hidden border-b border-green-950/10 bg-green-950 text-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="container-x relative grid gap-10 py-12 lg:grid-cols-[1.05fr_.95fr] lg:items-start lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-300">
              For Harare homeowners
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-[1.04] text-white sm:text-5xl">
              Selling your house?
              <br />
              Keep the agent’s commission.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              RentaMusha is opening a for-sale section in Harare. Register your house now, set your
              asking price and deal with buyers directly. No valuation fee, no exclusivity and no
              commission.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={() => scrollTo('seller-form')} className="btn-gold">
                Register your house <ArrowRight size={15} />
              </button>
              <a
                href={`https://wa.me/${SITE.founder.whatsapp}?text=${encodeURIComponent(
                  'Hi, I would like to sell my house in Harare.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn border border-white/20 text-white hover:bg-white/10"
              >
                <MessageCircle size={16} /> WhatsApp us
              </a>
            </div>

            <div className="mt-7 grid gap-2.5 text-xs font-bold text-white/65 sm:grid-cols-3">
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-gold-300" /> No listing fee
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-gold-300" /> No commission
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={14} className="text-gold-300" /> Your number stays private
              </span>
            </div>

            <div className="mt-7 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs leading-relaxed text-white/60">
              <span className="font-extrabold text-gold-200">Still being built.</span> The for-sale
              section is not live yet. Registering puts you first in line when it opens, and nothing
              is published without your approval.
            </div>
          </div>

          <div className="lg:pl-4">
            <SellerLeadForm />
          </div>
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
            Why sell direct
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
            You know the house. You can answer the questions.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            An estate agent is useful for some sales. For many Harare homeowners, the commission is
            hard to justify when the buyer is already asking about the borehole, the title deed and
            the gate. RentaMusha gives you a clean listing and puts the enquiry in your hands.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {reasons.map((reason) => (
            <div key={reason.title} className="card p-5">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-green-50 text-green-700">
                {reason.icon}
              </div>
              <h3 className="mt-3 text-base font-extrabold text-green-950">{reason.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{reason.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-green-950/10 bg-white">
        <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_.85fr] lg:items-start lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              How it will work
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              From first call to a buyer you choose.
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
            <button type="button" onClick={() => scrollTo('seller-form')} className="btn-primary mt-6">
              Register your house <ArrowRight size={15} />
            </button>
          </div>

          <div className="rounded-2xl bg-cream p-6 ring-1 ring-black/5 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
              <FileCheck2 size={18} className="text-green-700" /> What we will ask for
            </div>
            <p className="mt-1 text-xs text-muted">
              Have these ready for the call. It makes the listing faster and saves buyers a wasted
              trip.
            </p>
            <ul className="mt-4 grid gap-2.5">
              {checklist.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm font-semibold text-green-900">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-green-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              For buyers too
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              A for-sale section built like the rental one.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Buyers will search by suburb and price, see the title status and viewing arrangements,
              and contact the owner after signing in. No estate agent fee added to the asking price.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-ink/80">
              <li className="flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 shrink-0 text-green-600" />
                Suburb-level search across Harare.
              </li>
              <li className="flex items-start gap-2">
                <KeyRound size={15} className="mt-0.5 shrink-0 text-green-600" />
                Clear notes on title, tenants and viewings.
              </li>
              <li className="flex items-start gap-2">
                <Users size={15} className="mt-0.5 shrink-0 text-green-600" />
                Signed-in buyers, so you know who is asking.
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck size={15} className="mt-0.5 shrink-0 text-green-600" />
                Listings checked before they go live.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-green-950 p-6 text-white sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-300">
              A fair warning
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold">We are not a law firm.</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              RentaMusha helps you advertise the house and talk to buyers. It does not draft the
              agreement of sale, check the title or handle the transfer. Use a registered
              conveyancer for that part, and never sign an agreement you do not understand.
            </p>
            <div className="mt-5 rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-white/60">
              <ShieldCheck size={15} className="mr-1.5 inline text-gold-300" />
              We will never ask you to send money to release a buyer or a listing.
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-green-950/10 bg-white">
        <div className="container-x grid gap-8 py-12 lg:grid-cols-[.8fr_1.2fr] lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">FAQ</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              Questions sellers ask.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Still unsure? WhatsApp the founder. A real person replies.
            </p>
            <a
              href={`https://wa.me/${SITE.founder.whatsapp}?text=${encodeURIComponent(
                'Hi, I have a question about selling my house on RentaMusha.'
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

      <section id="seller-form" className="scroll-mt-24 border-t border-green-950/10 bg-cream">
        <div className="container-x grid gap-8 py-12 lg:grid-cols-[.9fr_1.1fr] lg:items-start lg:py-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
              Register your house
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-green-950 sm:text-4xl">
              Put your house on the list.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Leave your number and we will call or WhatsApp you within one working day. We will
              explain the for-sale section, answer your questions and help you work out a realistic
              asking price. No obligation to list.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-ink/80">
              {[
                'A quick call at a time that suits you',
                'Help with photos, pricing and the description',
                'No exclusivity and no commission',
                'Nothing published until you approve it'
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-green-600" /> {item}
                </li>
              ))}
            </ul>
            <Link to="/list-your-property" className="btn-outline btn-sm mt-5">
              I want to rent it out instead <ArrowRight size={14} />
            </Link>
          </div>
          <SellerLeadForm id="seller-form-fields" />
        </div>
      </section>
    </div>
  )
}
