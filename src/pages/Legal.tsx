export function LegalPage() {
  return (
    <div className="container-x max-w-3xl py-8 lg:py-12">
      <p className="text-xs font-extrabold uppercase tracking-wider text-green-700">Legal</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">
        Terms, privacy and landlord rules
      </h1>
      <p className="mt-2 rounded-xl bg-green-50 px-4 py-3 text-xs font-semibold text-green-900">
        Last updated November 2026. Questions about these terms? Contact us using the details below.
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-ink/80">
        <section>
          <h2 className="text-lg font-extrabold text-green-950">1. What RentaMusha is</h2>
          <p className="mt-2">
            RentaMusha is a free listing platform that connects tenants with landlords and registered agents
            in Zimbabwe. We are not a party to any tenancy agreement, we do not collect rent or deposits, and
            we do not guarantee that a property is available or that a tenant will pay.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">2. Accounts</h2>
          <p className="mt-2">
            You must give accurate details and keep your password private. One person, one account. We may
            suspend accounts that post false listings, harass other users, or attempt to bypass our safety
            checks.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">3. Landlord rules</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Only list a property you own or are authorised to let.</li>
            <li>Photos must be of the actual property, taken recently.</li>
            <li>The rent, deposit and condition must be accurate.</li>
            <li>Do not ask for money before a viewing.</li>
            <li>Do not post phone numbers, WhatsApp links or emails in the description.</li>
            <li>Mark the home as rented as soon as it is taken.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">4. Privacy</h2>
          <p className="mt-2">
            We collect your name, email, phone and WhatsApp number so tenants and landlords can contact each
            other. Phone numbers and exact addresses are hidden from the public and shown only to signed-in
            users. We do not sell your data. We use Supabase for authentication, database and photo storage,
            and GitHub Pages to serve the site.
          </p>
          <p className="mt-2">
            If you ask us to call you back about listing a property, we also store the name, phone number,
            email, suburb, property count and message you submit. That information is used only to contact
            you about listing and is visible only to RentaMusha admins.
          </p>
          <p className="mt-2">
            You can ask us to correct or delete your account by emailing{' '}
            <a className="font-bold text-green-700" href="mailto:elviskwaramba@gmail.com">
              elviskwaramba@gmail.com
            </a>
            . We aim to respond within seven working days.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">5. Reporting and moderation</h2>
          <p className="mt-2">
            Use the Report button on any listing. We may remove listings, suspend accounts, or pass information
            to the police where there is evidence of fraud. Reports are reviewed by a human.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">6. Donations</h2>
          <p className="mt-2">
            Donations are voluntary and do not buy any special access. We publish what donations are used for
            on the Support page. Never send money to a personal account that is not listed on that page.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">7. Contact</h2>
          <p className="mt-2">
            RentaMusha, Harare, Zimbabwe. Email{' '}
            <a className="font-bold text-green-700" href="mailto:elviskwaramba@gmail.com">
              elviskwaramba@gmail.com
            </a>{' '}
            or WhatsApp{' '}
            <a className="font-bold text-green-700" href="https://wa.me/263772527284">
              +263 772 527 284
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
