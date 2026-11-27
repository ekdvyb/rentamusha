# Google Play data safety answers

These answers describe the current RentaMusha app. Data lives in Supabase for authentication, database and photo storage. The website is served by GitHub Pages. The agent registry is part of the same service.

## Data collected and shared

| Play Console prompt | Answer to enter |
| --- | --- |
| What data does the app collect? | Email address, name, phone number, WhatsApp number, listing details and photos, chat messages, saved listing IDs, optional donation reference, call-back leads submitted by landlords, and agent registry details. Agent registry details include the agent's name and phone, the owner mandate provided by the agent, landlord details supplied with the mandate, a verification code and verification status. |
| Is the data collected shared with third parties? | No. RentaMusha does not sell user data and does not share it with advertisers. Supabase is the service provider that stores app data and handles authentication and photo storage. |
| How is the data used? | To let tenants, landlords and mandated agents contact each other, to show contact details only to signed-in users, to check and moderate listings, to verify agents against owner mandates, to let tenants look up agents by phone or code, to respond to support requests, and to acknowledge optional support. Call-back leads are used only to contact the person who submitted them. |
| Who can see the data? | Public listing details can be seen by app users. Phone numbers and street addresses are shown only to signed-in users. Chat messages are visible to the two people in the conversation and to RentaMusha admins where needed for moderation or a dispute. Call-back leads are visible only to RentaMusha admins. Agent verification status and the owner link are visible in public lookup. Owner phone numbers are not shown in public lookup. Owner mandate documents and landlord details supplied with a mandate are visible to the agent who submitted them and to RentaMusha admins. |
| Is the data encrypted in transit? | Yes. The app uses HTTPS/TLS to talk to the website and Supabase. |
| Can users request deletion? | Yes. Email elviskwaramba@gmail.com or use the contact details on https://ekdvyb.github.io/rentamusha/#/legal. We aim to respond within seven working days. |
| What does deletion remove? | Profile, listings and photos. Agent registration details can also be corrected or deleted on request. Messages may be kept for a short period where needed to resolve a report or a legal dispute. Verification records may be kept where needed to resolve a dispute about a mandate. |
| Are there third-party ad SDKs? | No. |
| Is the data used for advertising? | No. |
| Is Google sign-in used? | Google sign-in is optional and disabled by default. If it is enabled in a future build, this declaration must be updated before release. |

## Notes for the Data safety form

- Select that data is collected and that it is used for app functionality, communication, identity or account access, and safety or moderation as applicable.
- Include agent registration details only as described above. Admin verification happens only after the owner mandate is confirmed.
- Select that the app does not collect data for advertising or analytics from ad SDKs.
- Select that data is encrypted in transit.
- Select that users can request deletion, and provide the email address and legal page URL above.
- Do not claim that data is anonymised, aggregated, sold, used for ads, or sent to analytics partners. None of those statements match the current app.
- Do not claim that every user or every listing is verified. The true statements are that every listing is checked by a person and that an agent is marked verified only after an admin confirms the owner mandate.
- Do not describe lookup logs as collected unless the released build actually stores them. This pack does not claim that tenant lookup queries are stored.

## Short answer for the app listing or in-app notice

RentaMusha stores your account details, listing details and photos, messages, optional support reference, call-back leads and, for agents, owner mandate and landlord details in Supabase. We use them to connect people, check listings, verify agent mandates and answer support requests. We do not sell data and we have no third-party ad SDKs. Data is encrypted in transit. To correct or delete your account or agent record, email elviskwaramba@gmail.com or use https://ekdvyb.github.io/rentamusha/#/legal.

## Agent lookup

Tenants can look up an agent by phone number or verification code at https://ekdvyb.github.io/rentamusha/#/agents. Public lookup shows whether the agent is verified and linked to an owner. It does not reveal the owner's phone number. Verification means an admin confirmed the owner mandate. It is not a guarantee of a particular house.

## Viewing fees and WhatsApp groups

RentaMusha does not charge tenants to view a house. Do not pay anyone just for a viewing. We target dubious WhatsApp viewing groups that ask for viewing fees or hide who has authority to let. Legitimate agents with a written owner mandate are welcome.

## Donation reference

If a supporter adds a reference on the support page, that reference is used only to identify the optional contribution and acknowledge it. Do not ask users to put bank PINs, passwords or other sensitive details in the reference field.

## Google sign-in note

Google sign-in is not enabled in the default configuration. Reviewers and users sign in with email and password. If Google sign-in is switched on later, configure the OAuth consent screen and release signing certificate, then update this data safety declaration before upload.
