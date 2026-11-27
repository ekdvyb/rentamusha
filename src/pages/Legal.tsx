export function LegalPage() {
  return (
    <div className="container-x max-w-3xl py-8 lg:py-12">
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">Legal</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-green-950 sm:text-5xl">
        Terms, privacy and listing rules
      </h1>
      <p className="mt-3 rounded-xl bg-green-50 px-4 py-3 text-xs font-semibold text-green-900">
        Last updated November 2026. Questions about these terms? Use the contact details below.
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-ink/80">
        <section>
          <h2 className="text-lg font-extrabold text-green-950">1. What RentaMusha is</h2>
          <p className="mt-2">
            RentaMusha is a free listing site for rentals and, when it opens, homes for sale in
            Harare, Zimbabwe. We are not a party to any tenancy or sale agreement. We do not collect
            rent or deposits, and we do not guarantee that a property is available, that a buyer will
            pay, or that a title is clean.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">2. Accounts</h2>
          <p className="mt-2">
            You need an account to contact a landlord or seller. Give accurate details and keep your
            password private. One person, one account. We may suspend accounts that post false
            listings, harass other users or try to get around our checks.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">3. Listing rules</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Only list a property you own or are authorised to let or sell.</li>
            <li>Photos must be of the actual property, taken recently.</li>
            <li>The rent, deposit, asking price and condition must be accurate.</li>
            <li>Do not ask for money before a viewing.</li>
            <li>Do not post phone numbers, WhatsApp links or emails in the description.</li>
            <li>Mark the property as rented or sold as soon as it is taken.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">4. Privacy</h2>
          <p className="mt-2">
            We collect your name, email, phone and WhatsApp number so tenants, buyers, landlords and
            sellers can contact each other. Phone numbers and street addresses are hidden from the
            public and shown only to signed-in users. We do not sell your data. We use Supabase for
            authentication, database and photo storage, and secure static hosting to serve the site.
          </p>
          <p className="mt-2">
            If you ask us to call you back about listing or selling a property, we also store the
            name, phone number, email, suburb, property count, asking price and message you submit.
            That information is used only to contact you and is visible only to RentaMusha admins.
          </p>
          <p className="mt-2">
            You can delete your account inside the app from Profile / Delete account, or on this page
            by emailing us. Deleting your account removes your profile, listings, photos, saved homes
            and messages. If you cannot sign in, email us and we will delete it for you after we
            verify that you own the account.
          </p>
          <p className="mt-2">
            You can ask us to correct your details by emailing{' '}
            <a className="font-bold text-green-700" href="mailto:elviskwaramba@gmail.com">
              elviskwaramba@gmail.com
            </a>
            . We aim to respond within seven working days. Deleting your account removes your
            profile, listings and photos. Messages may be kept for a short period where we need them
            to resolve a report or a legal dispute.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">5. Reporting and moderation</h2>
          <p className="mt-2">
            Use the Report button on any listing. We may remove listings, suspend accounts or pass
            information to the police where there is evidence of fraud. Reports are reviewed by a
            person.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">6. Donations</h2>
          <p className="mt-2">
            Donations are voluntary and do not buy special access or a better listing. We publish
            what donations are used for on the Support page. Never send money to a personal account
            that is not listed there.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">7. The Android app</h2>
          <p className="mt-2">
            The RentaMusha Android app uses the same account and data as the website. It is a wrapper
            around the same service, not a separate marketplace. The same terms, privacy rules and
            listing rules apply.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-green-950">8. Contact</h2>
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
