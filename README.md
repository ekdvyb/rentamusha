# RentaMusha

A free, owner-first property marketplace for Harare, Zimbabwe. Landlords list directly, tenants contact the owner, and dubious middlemen with hidden markups are kept out. Every listing is checked by a person.

The source repo is public. The site is a static **Vite + React + Tailwind** app deployed to **GitHub Pages** by GitHub Actions, backed by **Supabase** for authentication, Postgres, photo storage and realtime chat.

> **Pilot status:** Harare only, free for landlords and tenants. No paywall, no commission and no hidden fees. Only the owner or a registered agent with a written mandate may list. Optional donations keep the site running.

---

## What is included

### For landlords
- Free landlord accounts with email/password or Google sign-in.
- Four-step listing wizard with **in-browser WebP compression** (up to 16 photos).
- Structured details tenants actually ask for: water source and reliability, electricity, security, amenities, house rules and availability.
- Approximate map pin; exact address and phone number stay hidden from the public.
- Landlord dashboard: views, enquiries, edit, renew, mark rented, delete.
- Direct in-app chat with tenants, plus WhatsApp and phone links for signed-in users.
- **Call-back request pipeline** for landlords who are not ready to self-serve. Leads are stored in Supabase and managed from the admin console.
- A separate **Sell your home** page registers interest in the upcoming for-sale section, with the same private-contact rules.
- Legitimate agents can register at `/#/agents` with the owner's name and written mandate reference.
- In-app **account deletion** from the Profile page, plus a deletion path on the legal page for people who cannot sign in.

### For tenants
- Public browsing and search by suburb, budget, bedrooms, property type, furnished and verified. The picker covers Harare plus Epworth, Ruwa, Norton and Chitungwiza.
- Listing detail pages with photos, honest condition notes and an approximate location.
- Public **agent lookup** by phone number or verification code. It shows mandate status and a masked owner link, never the owner's phone.
- Clear rule against viewing fees and paid WhatsApp viewing groups.
- Saved homes, in-app chat and report-a-listing flow.
- Contact details revealed only after sign-in.

### For admins
- Approve, reject, suspend, verify and feature listings.
- Verify landlords and agents. Agent verification requires a checked written owner mandate.
- Review the agent registry, reports, donations, call-back leads and seller registrations.
- Work the lead pipeline: new → contacted → converted / closed.

### Security
- Row Level Security is enabled on every table from day one.
- Landlords can only edit their own listings.
- Users can only read conversations and messages they belong to.
- Storage policies restrict photo writes to the owner’s folder.
- The public site uses the **anon key** only. The service-role key is never shipped to the browser.

---

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | React 18, TypeScript, Vite 6 |
| Styling | Tailwind CSS, Manrope variable font |
| Routing | React Router `HashRouter` (works on static hosts without rewrites) |
| Maps | Leaflet + OpenStreetMap |
| Icons | Lucide |
| Auth & data | Supabase (Auth, Postgres, Storage, Realtime) |
| Hosting | GitHub Pages (GitHub Actions workflow) |
| PWA | `vite-plugin-pwa` (installable, offline shell) |
| Android | Capacitor 8, signed AAB and APK, package `com.rentamusha.app` |

---

## Local setup

### 1. Install dependencies

```bash
cd rentamusha
npm install
```

### 2. Create `.env.local`

```bash
cp .env.example .env.local
```

Fill in the Supabase project URL and **anon** key:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_BASE=/
VITE_GOOGLE_AUTH=false
```

The anon key is designed to be public. RLS protects the data.

### 3. Run the dev server

```bash
npm run dev
```

Open <http://localhost:5173>.

### 4. Build and typecheck

```bash
npm run typecheck
npm run build
npm run preview
```

---

## Supabase setup

### 1. Create a project

Create a project in the [Supabase dashboard](https://supabase.com/dashboard). The current pilot uses the Frankfurt region (`eu-central-1`), the closest available region for Zimbabwe.

### 2. Push the schema

Install the Supabase CLI, then link and push:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Migrations live in `supabase/migrations/`:

- `20261126090000_init.sql` — profiles, listings, photos, conversations, messages, saved listings, reports, donations, triggers, RLS, RPCs and storage buckets.
- `20261126100000_landlord_leads.sql` — landlord call-back requests and the `request_landlord_callback` RPC.
- `20261127100000_harden_rls.sql` — tighter policies on reports, profiles and public views.
- `20261127120000_seller_leads.sql` — adds the `p_source` argument so seller registrations appear separately in the admin console.
- `20261127130000_account_deletion.sql` — `delete_my_account()` RPC for Play Store account deletion compliance.
- `20261127140000_agent_registry.sql` — agent records, owner mandate fields, public lookup RPC and admin-only review policies.
- `20261127150000_admin_control.sql` — admin activity log and triggers.
- `20261127160000_admin_role_tools.sql` — `set_user_role(...)` and `set_user_ban(...)` RPCs.
- `20261127170000_agent_whatsapp_fix.sql` — corrected agent registration signature.
- `20261127180000_messages_refinement.sql` — chat indexes, realtime payloads and the agent role.
- `20261127200000_tenant_recommendations.sql` — private neighbour referrals with consent and admin review.
- `20261127210000_tenant_recommendation_landlord_update.sql` — landlord follow-up status updates.
- `20261127220000_super_admin.sql` — one-time founder super admin: protected account created on first sign-up, admin helpers that refuse to demote or ban it.

### 3. Configure Auth

In **Authentication → URL Configuration**:

- **Site URL:** `https://rentamusha.co.zw/`
- **Redirect URLs:**
  - `https://rentamusha.co.zw/**`
  - `http://localhost:5173/**`

In **Authentication → Providers → Email**, enable email/password. For a smooth pilot, enable **Confirm email** off (auto-confirm) or configure SMTP before launch.

Google sign-in is optional. To enable it:

1. Create an OAuth client in Google Cloud Console.
2. Add the Supabase callback URL as an authorised redirect URI:
   `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
3. Paste the client ID and secret into **Authentication → Providers → Google**.
4. Add your site and localhost URLs to the Google authorised JavaScript origins.
5. Set `VITE_GOOGLE_AUTH=true` in the build environment (or in the ignored `.env.local`) and redeploy.

Until step 5 the Google button stays hidden, so nobody is sent to a “provider not enabled” error page. Email/password sign-in works without it.

### 4. Create the super admin account

After pushing the migrations, go to `/#/login` on the deployed site and enter
`elviskwaramba@gmail.com`. Because this is the first time that email is used,
the login screen switches to **Create the super admin account**. It creates the
account after you choose a password with at least eight characters, including a
letter and a number, then sends you straight to `/#/admin`.

Use **Change super admin password** in the admin console if you need to update
it later. Store your chosen password in a password manager.

If email confirmation is enabled, confirm the link first, then sign in with
the password you chose. After setup, that email uses the normal password login.
The database trigger in `20261127220000_super_admin.sql`
gives that one address full admin rights and marks it `is_super_admin`; other
accounts cannot promote themselves by passing a role in sign-up metadata. Other
admins cannot demote or ban the super admin, and the admin console shows the
account as protected.

If you need to create or repair the account from your own machine instead, the
bootstrap script is still available (it needs the service-role key, which is
never shipped in the app):

```bash
SUPABASE_URL=https://YOUR-PROJECT.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key \
ADMIN_EMAIL=elviskwaramba@gmail.com \
ADMIN_PASSWORD='a-strong-password' \
ADMIN_NAME='Elvis Kwaramba' \
npm run seed
```

Neither path creates fake listings or uploads stock photos — real landlords
create their own listings through the site. Store the password in a password
manager; there is no password reset flow in the app itself.

### 5. Storage buckets

The initial migration creates two public buckets with RLS policies:

- `listing-photos` — listing images, written to `{user_id}/...`
- `avatars` — profile photos, written to `{user_id}/avatar.webp`

No manual bucket setup is required.

---

## Deploy to GitHub Pages

The `.github/workflows/deploy.yml` workflow builds the site and deploys `dist` to GitHub Pages on pushes to `main` (or a manual run on `main`). The custom domain is apex-only: `https://rentamusha.co.zw/`, and the Vite base path is `/`. `public/CNAME` retains the domain in the repository, but GitHub Pages ignores CNAME files in Actions artifacts; the custom domain must also be set in repository Pages settings.

The repository must remain public on the current GitHub plan to use Pages. The built website is public as well.

### 1. Add the build variables

In the repository, open **Settings → Secrets and variables → Actions → Variables** and add:

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | The production Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | The public Supabase anon key |
| `VITE_GOOGLE_AUTH` | `false` unless Google sign-in is configured |

These are public frontend build values. Never add the Supabase service-role key to GitHub Actions variables or any `VITE_` variable.

### 2. Enable GitHub Pages

In the repository, open **Settings → Pages**, choose **GitHub Actions** as the build and deployment source, and set the custom domain to `rentamusha.co.zw`. GitHub recommends adding the custom domain before configuring DNS. Merge or push the workflow to `main`; the Actions workflow will build and publish the site. This workflow does not deploy to Cloudflare Pages. Keep the existing Cloudflare deployment until GitHub Pages is live, then remove the old Pages project from Cloudflare separately.

### 3. Point the domain at GitHub Pages

At Webzim, open the DNS management page for `rentamusha.co.zw`. Remove conflicting apex A/AAAA records and add GitHub Pages' apex A records:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

GitHub also supports these optional AAAA records:

```text
2606:50c0:8000::153
2606:50c0:8001::153
2606:50c0:8002::153
2606:50c0:8003::153
```

Do not change Webzim nameservers to Cloudflare for this setup. No `www` hostname is configured. GitHub's custom-domain setup will check the DNS; enable **Enforce HTTPS** in **Settings → Pages** once the certificate is ready.

### 4. Verify the launch

In Supabase **Authentication → URL Configuration**, set the Site URL to `https://rentamusha.co.zw/` and allow `https://rentamusha.co.zw/**` and `http://localhost:5173/**`. After DNS propagates and the workflow succeeds, check `https://rentamusha.co.zw/`, the login and legal routes, static assets, sign-in redirects and HTTPS before announcing the site.

---

## Project structure

```
rentamusha/
├─ docs/                        # setup, admin and release documentation
├─ public/                        # brand assets, PWA icons, OG image
├─ scripts/seed.mjs               # bootstrap the admin account
├─ src/
│  ├─ components/                 # Layout, ListingCard, maps, lead form, UI
│  ├─ lib/                        # Supabase client, auth, API, types, content
│  ├─ pages/                      # Home, ListProperty, Search, ListingDetail,
│  │                              # Dashboard, NewListing, Inbox, Chat, Saved,
│  │                              # Profile, Admin, Support, Safety, Legal
│  ├─ App.tsx                     # HashRouter + providers + routes
│  ├─ index.css                   # Tailwind + Leaflet + brand styles
│  └─ main.tsx
├─ supabase/migrations/           # schema, RLS, RPCs, storage policies
├─ .env.example
├─ index.html
├─ tailwind.config.js
└─ vite.config.ts
```

---

## Landlord lead pipeline

The public call-back form posts to the `request_landlord_callback` RPC, not directly to the table.

- Anyone can submit a request without an account.
- The RPC normalises the phone number and silently drops duplicate requests within 10 minutes.
- Only admins can read or update leads.
- The admin console shows new leads with click-to-call and WhatsApp actions.
- Statuses: `new`, `contacted`, `converted`, `closed`.

This gives the team a real acquisition pipeline before a landlord is ready to create an account.

---

## Neighbour tenant recommendations

Open `/#/recommend-tenant` when a neighbour knows someone who is looking for a home. The form
captures the recommender, the tenant, the suburb, basic needs, an optional RentaMusha listing and a
short reason. It requires explicit consent before any details are stored.

- Anyone can submit a recommendation without an account.
- The RPC normalises phone numbers and returns the existing reference for repeat submissions within 10 minutes.
- Each recommendation gets an 8-character reference code for follow-up.
- A recommendation is never a public review. Only the relevant landlord and admins can read it.
- When a listing is selected, that landlord can see the referral in the dashboard and move it to contacted or closed.
- Admins review all referrals in the Tenant refs tab and can mark them contacted, shared or closed.
- Statuses: `new`, `contacted`, `shared`, `closed`.

---

## Data model at a glance

| Table | Purpose |
| --- | --- |
| `profiles` | User profile, role (`tenant` / `landlord` / `agent` / `admin`), `is_super_admin` flag, contact details, verification |
| `listings` | Property details, private address and exact coordinates |
| `listing_photos` | Ordered photos, storage path or external URL |
| `conversations` | One thread per tenant + listing |
| `messages` | Realtime chat messages and read receipts |
| `saved_listings` | Tenant shortlist |
| `reports` | Abuse/fraud reports with status |
| `donations` | Optional supporter records |
| `landlord_leads` | Call-back requests from prospective landlords |
| `agents` | Agent registration, owner mandate details and verification code |
| `tenant_recommendations` | Private neighbour referrals for tenants, with consent and status |
| `admin_activity` | Read-only audit trail of changes to listings, profiles, agents, leads, reports, recommendations and donations |
| `user_flags` | Private admin ban flags and reasons |

Public views:

- `listings_public` — safe listing fields + cover photo + landlord display name/badge, no address or contact details.
- `profiles_public` — safe landlord display fields.

Key RPCs:

- `start_conversation(listing_id)`
- `mark_conversation_read(conversation_id)`
- `increment_listing_views(listing_id)`
- `renew_listing(listing_id)`
- `request_landlord_callback(...)`
- `delete_my_account()`
- `register_agent(...)`
- `lookup_agent(...)`
- `recommend_tenant(...)`
- `set_user_role(...)`
- `set_user_ban(...)`
- `is_super_admin()`
- `super_admin_account_exists(...)`

---

## Admin control and moderation

Sign in with the admin account, then open `/#/admin`. The admin console starts on an Overview
page with live counts and a "Needs attention" queue. It has tabs for listings, leads, agents,
tenant referrals, landlords, reports and donations.

- **Backend:** Supabase holds auth, the database and photo storage. The website only ships the
  public anon key. The service role key is never put in the repo or the mobile bundle.
- **Access:** Admin rights come from the `role = 'admin'` value on the user's profile. Row Level
  Security checks that role on every admin read and write. The `set_user_role(...)` RPC lets an
  admin promote or demote another account, and refuses self-changes. The founder account also has
  `is_super_admin = true`: it cannot be demoted, banned, or have that flag removed by another admin.
- **Numbers:** Counts come from the live tables: pending listings, new landlord leads, pending
  agent mandates, new tenant referrals, open reports and landlords. Press **Refresh numbers** to pull the latest values.
- **Notifications:** The console surfaces a "Needs attention" panel with links to each queue. An
  audit trail records inserts, updates and deletes on listings, profiles, agents, leads, reports
  and donations, so you can see what changed and when.
- **Moderation:** Admins approve listings, verify landlord badges, check written owner mandates
  before verifying an agent, review tenant referrals, resolve reports, work leads and manage
  donations. The Landlords tab also has role and ban controls. Ban flags are private and only
  visible to admins.
- **Hosting:** The production host is GitHub Pages. The canonical site URL is `https://rentamusha.co.zw/`; configure it in GitHub Pages and the Supabase Auth dashboard as described above.

Before launch, change the admin password stored outside the repo, back up the release keystore,
and confirm the Supabase redirect URLs.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite on `0.0.0.0:5173` |
| `npm run typecheck` | TypeScript checks |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Preview the production build |
| `npm run seed` | Create/update the admin account (requires service-role env vars) |
| `npm run build:mobile` | Build web assets with base `/` and sync them into Android |
| `npm run android:build` | Build signed release AAB and APK |
| `npm run android:open` | Open the Android project in Android Studio |

---

## Configuration notes

- **Base path:** `VITE_BASE` controls Vite’s `base`. GitHub Pages uses `/` for the configured custom domain; local dev also uses `/`.
- **Auth redirects:** the app uses PKCE and stores the intended return path in `sessionStorage` under `rentamusha:returnTo`, so Google OAuth returns cleanly to a hash route.
- **Photos:** compressed to WebP in the browser before upload (`browser-image-compression`). Max 16 per listing, max 0.5 MB / 1600 px.
- **Maps:** OpenStreetMap tiles via Leaflet. Exact pins are only shown to signed-in users; public pages use an approximate suburb pin.
- **Donations:** the Support page opens the EcoCash USSD menu and shares payment details privately on request. No phone number or bank account is printed in the app or committed to this repository. Keep payment details in your password manager and rotate them if they are ever exposed.
- **Legal:** the Terms/Privacy page is a practical pilot draft, not legal advice. Have it reviewed for Zimbabwe before scaling.

---

## Android release

The Android app is a Capacitor wrapper around the same site and the same Supabase project. It uses `com.rentamusha.app`, target SDK 36 and the RentaMusha icon and splash assets.

```bash
npm install
npm run build:mobile
export JAVA_HOME="$HOME/.local/share/jdk-21"
export ANDROID_HOME="$HOME/.local/share/rentamusha-android"
cd android && ./gradlew bundleRelease assembleRelease
```

The signing key is deliberately outside the repository:

- Keystore: `~/.config/rentamusha/android/rentamusha-release.jks`
- Gradle properties: `~/.config/rentamusha/android/keystore.properties` (chmod 600)
- Alias: `rentamusha`

Back up the keystore and its passwords. Google Play App Signing can use this upload key, but losing it means you cannot publish a compatible update.

Built artifacts are copied to `release/`:

- `release/RentaMusha-v0.1.0.aab` for Google Play
- `release/RentaMusha-v0.1.0.apk` for direct install and testing

The Play Store listing copy, screenshots, data-safety answers and release checklist are in `marketing/`.

---

## Before a public launch

- [ ] Confirm the founder phone/email in `src/lib/content.ts` and keep payment details outside the repo.
- [ ] Configure SMTP and turn email confirmation back on.
- [ ] Review the Terms, Privacy and landlord rules with a Zimbabwean lawyer.
- [ ] Enable GitHub Pages with the Actions workflow and set `rentamusha.co.zw` as the custom domain.
- [ ] Add GitHub Pages apex DNS records at Webzim; set the Supabase Auth Site URL and redirect allowlist, then verify the live site and HTTPS before announcing the domain.
- [ ] Seed the first real listings with landlord consent. No stock photos.
- [ ] Set up a moderation rota for reports, leads and written owner mandates. Do not verify an agent without seeing the mandate.
- [ ] Upload the AAB, screenshots, icon and feature graphic in Play Console.
- [ ] Complete the Play data-safety form and declare the privacy policy URL at `/#/legal`.
- [ ] Add analytics (privacy-friendly) and error monitoring.

---

## Licence

Private pilot project. All brand assets and listing content belong to RentaMusha.
