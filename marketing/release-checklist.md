# Play release checklist

Use this before each Google Play upload. Do not commit, push or publish from this marketing folder.

## 1. Build and bundle

- Confirm app name: RentaMusha
- Confirm application id: `com.rentamusha.app`
- Build a signed release AAB, not a debug APK.
- Expected AAB path after build: `rentamusha/android/app/build/outputs/bundle/release/app-release.aab`. Verify the file after building. No AAB is stored in this marketing pack.
- Confirm target API 36 and compile SDK 36 in the generated Android project before upload.
- Keep signing keys and credentials outside the repository.
- Confirm the build is the configured release build. If it shows that Supabase is not connected, do not upload it.

## 2. Store listing

- App name: RentaMusha, from `marketing/play-store/listing-copy.md`
- Short description: use the 75 character text in `marketing/play-store/listing-copy.md`
- Full description: copy from `marketing/play-store/listing-copy.md`, including agent registry, owner mandate verification, no viewing fees and the WhatsApp viewing-group warning
- Keywords: copy from `marketing/play-store/listing-copy.md`
- Feature bullets: use the four bullets in `marketing/play-store/listing-copy.md`
- Release notes: copy from `marketing/play-store/listing-copy.md`
- Website: https://ekdvyb.github.io/rentamusha/
- Privacy policy URL: https://ekdvyb.github.io/rentamusha/#/legal
- Agent registry and lookup: https://ekdvyb.github.io/rentamusha/#/agents
- Support URL: https://ekdvyb.github.io/rentamusha/#/support

## 3. Graphics and screenshots

- Feature graphic: upload `marketing/store/feature-graphic.png`, 1024x500
- App icon: use the existing 512 px icon from `rentamusha/public/icons/icon-512.png`, or the matching Android launcher icon
- Phone screenshots: eight pre-existing captures are in `marketing/store/screenshots/` as `01-home.png` through `08-support.png`, all 1080x1920. Check each one before upload. Use only screenshots from the real app.
- Do not use stock house photos, demo listings, invented prices or fake user quotes
- If any existing screenshot shows demo houses or invented listing data, replace it with a fresh real-app screenshot
- Suggested screenshot captions are in `marketing/play-store/listing-copy.md`. Use captions that cover agent registration, lookup by phone or code, and not paying to view a house.
- If screenshots do not show the agent registry, take a fresh real-app screenshot of the registry or lookup screen before upload
- Social and landlord graphics are not Play Store screenshots

## 4. Data safety

- Copy answers from `marketing/play-store/data-safety.md`
- Declare account details, phone and WhatsApp, listing details and photos, chats, saved listing IDs, optional donation reference, call-back leads and agent registry details
- Agent registry details include agent name and phone, owner mandate, landlord details supplied with the mandate, verification code and verification status
- State that data is used to contact counterparties, moderate listings, verify owner mandates, support agent lookup and answer support requests
- State that public lookup shows verification status and owner link, and does not reveal the owner's phone
- State that data is not sold
- State that data is encrypted in transit
- State that no third-party ad SDKs are used
- Provide account and agent record correction or deletion by email at elviskwaramba@gmail.com and the legal page URL
- Google sign-in is optional and disabled by default. If enabled, configure the OAuth consent screen and release signing certificate, then update the data safety declaration before upload

## 5. App access and reviewer notes

- Copy `marketing/play-store/app-access-and-review.md` into the App access section
- State clearly: no paywall, all core flows available, tenants never pay just to view a house, verification is not a paid service
- Do not put a password in Play Console, this repository or the marketing pack
- Test and admin credentials, including agent verification credentials, are held by Elvis Kwaramba outside the repository. Request them by email or WhatsApp if needed
- Tell the reviewer that there are no real listings yet and that this is expected
- Tell the reviewer not to publish a dummy listing or submit a fake owner mandate
- Ask the reviewer to check that public lookup shows agent verification and owner link only, and does not show the owner's phone
- Ask the reviewer to confirm that an agent becomes verified only after an admin confirms the owner mandate

## 6. Agent registry checks

- Confirm the agent registry URL works: https://ekdvyb.github.io/rentamusha/#/agents
- Confirm agents can register with their owner mandate and landlord details
- Confirm the verification code is issued only after admin confirms the owner mandate
- Confirm tenants can look up an agent by phone number or verification code
- Confirm lookup shows whether the agent is verified and linked to an owner
- Confirm lookup does not reveal the owner's phone
- Confirm copy does not call every agent bad. The target is dubious, unmandated agents, hidden fees, and WhatsApp viewing groups that charge before a viewing
- Confirm copy says verification means the owner mandate was confirmed, not that a house is guaranteed

## 7. Account and agent record deletion instructions

Publish these instructions in the app, on the legal page and in the Play Console:

To request correction or deletion of your RentaMusha account or agent record, email elviskwaramba@gmail.com or use the contact details at https://ekdvyb.github.io/rentamusha/#/legal. We aim to respond within seven working days. Deleting an account removes the profile, listings and photos. Agent registration details can be corrected or deleted on request. Messages and verification records may be kept for a short period where needed to resolve a report, a mandate dispute or a legal dispute.

If an in-app delete account action is added later, update this checklist and the legal page before the next release.

## 8. Upload steps

1. Sign in to Play Console and select the RentaMusha app.
2. Complete or confirm Store listing using section 2.
3. Complete Data safety using section 4.
4. Complete App access using section 5.
5. Confirm content rating answers match a rental marketplace with user-generated listings and human moderation.
6. Go to Production, Create new release, and upload the signed AAB from section 1.
7. Paste the release notes from `marketing/play-store/listing-copy.md`.
8. Review warnings, confirm target API 36 compliance, and roll out to production or the chosen track.
9. Save a copy of the uploaded AAB name and release notes outside this folder for future release notes.

## 9. After release

- Check that the store page renders all text without broken links.
- Check that the privacy policy and account deletion email work.
- Check that sign-in, listing form, agent registry and legal page open in the installed app.
- Check that public agent lookup does not reveal the owner's phone.
- Watch for reviews and crash reports.
- Keep claims truthful in every later update. Do not add proof, listings or supporter names that cannot be shown.
