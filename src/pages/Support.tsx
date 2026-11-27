import { HandHeart, Heart, MessageCircle, Smartphone, Sparkles } from 'lucide-react'
import { SITE } from '../lib/content'

export function SupportPage() {
  const whatsappUrl = `https://wa.me/${SITE.founder.whatsapp}?text=${encodeURIComponent(
    'Hi, please send me the EcoCash details for RentaMusha.'
  )}`

  return (
    <div className="container-x max-w-4xl py-8 lg:py-12">
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold-100 text-gold-700">
          <HandHeart size={26} />
        </div>
        <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
          Support RentaMusha
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-green-950 sm:text-5xl">
          Keep it free for everyone.
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          There are no listing fees, ads or commission. Donations pay for hosting, the domain and the
          time it takes to check listings and reports. Giving is optional.
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: <Sparkles size={18} />,
            title: 'Hosting and database',
            body: 'Supabase and secure hosting keep the site online.'
          },
          {
            icon: <Smartphone size={18} />,
            title: 'Phone checks later',
            body: 'Donations will fund SMS and phone verification when we can afford it.'
          },
          {
            icon: <Heart size={18} />,
            title: 'Safety reviews',
            body: 'Time spent checking reports and verifying landlords.'
          }
        ].map((item) => (
          <div key={item.title} className="card p-4">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-green-50 text-green-700">
              {item.icon}
            </div>
            <h2 className="mt-3 text-sm font-extrabold text-green-950">{item.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="card mt-8 p-5 sm:p-7">
        <div className="flex items-center gap-2 text-sm font-extrabold text-green-950">
          <Smartphone size={17} className="text-green-700" /> Give with EcoCash
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          We guide you through the EcoCash menu on your phone. No bank account or payment number is
          printed on this page.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a href="tel:*151%23" className="btn-primary justify-center sm:w-auto">
            <Smartphone size={16} /> Open EcoCash
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-gold justify-center btn-sm sm:w-auto"
          >
            <MessageCircle size={15} /> Get the number privately
          </a>
        </div>

        <ol className="mt-6 space-y-3 text-xs leading-relaxed text-muted">
          {[
            'Tap Open EcoCash. The dialler opens the EcoCash menu.',
            'Choose Send Money, then Registered Customer.',
            'Enter the number we send you on WhatsApp and the amount you want to give.',
            'Confirm the transfer and keep the reference from your confirmation message.'
          ].map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-green-50 text-[11px] font-extrabold text-green-700">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <p className="mt-5 rounded-xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink/75">
          If the dialler does not open, dial *151# yourself and follow the same steps. Ask us on
          WhatsApp if you need help. You never have to share your PIN.
        </p>
      </div>

      <div className="mt-6 rounded-2xl bg-green-900 px-5 py-4 text-white">
        <p className="text-sm font-extrabold">Prefer to give another way?</p>
        <p className="mt-1 text-xs text-white/65">
          Send us a WhatsApp message and we will arrange it. We will never post your details here.
        </p>
        <a href={whatsappUrl} target="_blank" rel="noreferrer" className="btn-gold btn-sm mt-3">
          <MessageCircle size={14} /> WhatsApp us
        </a>
      </div>

      <div className="mt-6 rounded-2xl bg-sand px-5 py-4 text-center">
        <p className="text-sm font-extrabold text-green-950">Supporters</p>
        <p className="mt-1 text-xs text-muted">
          We list supporters only with permission. Every donation goes towards the site, not to a
          middleman.
        </p>
      </div>
    </div>
  )
}
