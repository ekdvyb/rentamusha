# App access and review instructions

Use this text in the Google Play App access section and in any email to a reviewer.

## Reviewer access summary

No paywall. No paid tier. No special permission is needed for the core flows. All core features are available to any signed-in user. Tenants never pay just to view a house. Agent verification is not a paid service.

The app is a wrapper around the RentaMusha website service. It uses the same account, listings, messages and rules as https://ekdvyb.github.io/rentamusha/

Privacy policy URL: https://ekdvyb.github.io/rentamusha/#/legal

Agent registry and lookup: https://ekdvyb.github.io/rentamusha/#/agents

Support page: https://ekdvyb.github.io/rentamusha/#/support

## What the reviewer can do

1. Open the app and browse the rental area. There may be no published listings yet because RentaMusha has no real listings at launch. That is expected. Do not add staged houses or demo photos to make the app look busy.
2. Create an account with a valid email and password, or use a test account supplied by the founder on request. Test and admin credentials are stored outside this repository and must not be committed.
3. Open the listing form to check the property details and photo flow. Do not publish a dummy listing. If a listing is created for testing, remove it immediately.
4. Sign in and check that contact details are hidden from public view and shown to signed-in users only.
5. Open the agent registry at https://ekdvyb.github.io/rentamusha/#/agents. Review the registration form without submitting fake mandate details. If a test agent record is needed, request one from the founder and remove it after review.
6. Check that tenants can look up an agent by phone number or verification code. Confirm that public lookup shows whether the agent is verified and linked to an owner, and that the owner's phone number is not shown.
7. Confirm that a test agent is marked verified only after an admin confirms the owner mandate. Admin test credentials are held outside the repository.
8. Open the legal page from the app or use https://ekdvyb.github.io/rentamusha/#/legal to check privacy, terms, listing rules and account deletion instructions.
9. Open the support page to see that support is voluntary and does not unlock features or verification.

## Core flows available without payment

- Browse rentals as listings are published
- Sign up, sign in and sign out
- View listing details and photos for checked listings
- See phone and address only after sign-in
- Save a listing
- Contact the other party after sign-in
- List a property you own, or list with a written owner mandate if you are a registered agent
- Register as an agent with owner mandate and landlord details, and get a verification code after admin confirmation
- Look up an agent by phone or code to see verification status and owner link, without the owner's phone
- Report a listing or a dubious viewing group that asks for a viewing fee
- Read safety, legal and support information

## Test account guidance

Use a reviewer account created with a valid email address where the reviewer can receive mail. Do not put passwords in the repository, in this marketing pack, or in Play Console notes.

If a seeded admin account or a test agent record is needed for verification review, request it from Elvis Kwaramba by email at elviskwaramba@gmail.com or WhatsApp at https://wa.me/263772527284. The credentials are held outside the repository.

Do not upload a real owner mandate or real landlord details as test data unless the owner has agreed in writing. Do not leave test agent records in the live service after review.

## Configuration note for the reviewer

Use the configured release build supplied for review. If a build shows that Supabase is not connected, contact the founder for the configured build. Do not add keys or secrets to the repository to make review easier.

## Google sign-in note

Google sign-in is optional and disabled by default. Reviewers should use email and password. If Google sign-in is enabled for a release, add the release signing certificate to the OAuth configuration and test it before upload, then update the data safety declaration.

## Account deletion instructions for the reviewer

From the app or website, open the legal page at https://ekdvyb.github.io/rentamusha/#/legal and use the contact details there. Email elviskwaramba@gmail.com to request correction or deletion of an account or agent record. We aim to respond within seven working days. Deleting an account removes the profile, listings and photos. Agent registration details can be corrected or deleted on request. Messages and verification records may be kept for a short period where needed to resolve a report, a mandate dispute or a legal dispute.
