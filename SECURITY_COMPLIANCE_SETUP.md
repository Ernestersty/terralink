# TerraLink security and legal-compliance setup

**Status: implementation branch only. Not approved for production or legal publication.**
Branch: `security/legal-compliance-audit-2026-12`

This checklist records what the repository inspection found and what still requires operator, infrastructure, or legal work. It is not legal advice and does not certify compliance.

## Implemented in this branch

- A neutral date-of-birth screen is shown on the only sign-up flow. Under-13 entries are blocked in the browser. The date is not sent to Supabase or written to account metadata.
- Sign-up requires an unchecked-by-default acknowledgement and links to the four draft legal pages.
- Draft Privacy, Terms, Cookie Notice, and Copyright / DMCA pages are available from the footer and sign-up.
- A footer preference control records Accept / Reject with equal visual weight. No analytics, advertising, or session-replay SDK was identified in the inspected source.
- Google Fonts imports were removed; system font fallbacks are used.
- Google Maps is not loaded on dashboard mount. The map loads only after a map-specific user action. The key is read from `VITE_GOOGLE_MAPS_API_KEY`.
- Buyer map popup text is created with DOM text nodes rather than interpolating seller-controlled listing text into HTML.
- Property image uploads are limited in the client to JPEG, PNG, WebP, and GIF, with a 10 MB maximum and generated filenames.
- The offer-recording API now requires a verified Supabase access token and a buyer profile, checks the current listing price, and clearly returns a pending offer record rather than claiming a payment succeeded.

## Required operator actions before production

1. **Age enforcement:** the age check currently runs in the browser only. A user can bypass browser code and call Supabase Auth directly. Configure a server-enforced age eligibility gate before enabling public sign-ups. Do not store the date of birth. Test that under-13 users cannot create an Auth user or profile through direct API calls.
2. **Company identity and contacts:** replace every bracketed placeholder in `src/pages/LegalPages.jsx` and the footer:
   - `[COMPANY LEGAL NAME]`
   - `[COMPANY POSTAL ADDRESS]`
   - `[PRIVACY CONTACT EMAIL]`
   - `[PARENT/PRIVACY CONTACT EMAIL]`
   - `[LEGAL CONTACT EMAIL]`
   - `[GOVERNING LAW AND VENUE — LAWYER TO COMPLETE]`
   - `[DMCA AGENT FULL NAME]`
   - `[DMCA AGENT POSTAL ADDRESS]`
   - `[DMCA AGENT PHONE]`
   - `[DMCA AGENT EMAIL]`
3. **Google Maps:** set `VITE_GOOGLE_MAPS_API_KEY` in the Vercel environment for each deployed environment. Restrict the key by website referrer and only the Maps JavaScript / Geocoding APIs actually used. The map cannot load until this is configured.
4. **Supabase Storage:** configure the `property_images` bucket with a 10 MB server-side file-size limit and allowed MIME types `image/jpeg`, `image/png`, `image/webp`, `image/gif`. Review bucket visibility and Storage RLS so only authenticated sellers can upload into their own user-ID folder. Client-side checks are not a substitute for bucket enforcement.
5. **Deletion:** the privacy page currently gives a manual deletion-request route only. Implement and test deletion of the Auth user and every related profile, listing, payout, payment, and stored image according to the final database schema and legally required retention. Do not delete financial records that must legally be retained; have counsel set the retention schedule.
6. **DMCA operations:** the draft form only prepares an email and currently contains an invalid placeholder recipient. It does not create a case, log a notice, remove content, notify an uploader, process counter-notices, or enforce repeat-infringer suspensions. Build and test an authenticated admin workflow and case log before claiming that these procedures are operational. Register the designated agent at https://dmca.copyright.gov and keep the website contact details current. Renew the designation every three years.
7. **Email:** no marketing sender, newsletter, waitlist, or drip-email integration was found in this repository. Check Supabase Auth email templates and any external email provider/account separately. Keep authentication/transactional messages separate from marketing and apply opt-out/suppression controls if marketing is introduced.
8. **Subscriptions:** no recurring subscription or trial implementation was found. The current payment screen records an offer only; no provider is connected and no funds move. If subscriptions are introduced, implement jurisdiction-specific disclosures, affirmative consent, confirmation, cancellation, and renewal notices before accepting recurring payments.
9. **Production network audit:** use browser developer tools on logged-out and logged-in first page loads and after clicking each map button. The source-code expectation is:
   - Logged out: no third-party analytics, advertising, font, or map script is requested by the application.
   - Logged in: Supabase project `dbbctrmjnbqvshdlkjld.supabase.co` is contacted for profile/session-related requests.
   - After the explicit map action: Google Maps `maps.googleapis.com` and Google-hosted map assets such as `maps.gstatic.com` may be contacted.
   - Google Fonts and the old Unsplash fallback have been removed.
   Confirm the actual requests in each deployed environment before finalizing the Privacy and Cookie notices.
10. **Database security:** inspect Supabase RLS policies, Storage policies, Auth settings, backup/retention settings, and service-role key access. This repository-only audit did not inspect the live Supabase schema or policies. Keep `SUPABASE_SERVICE_ROLE_KEY` server-side only.
11. **Legal review:** have counsel review the final policies and operational practices for Tanzania and every market where TerraLink actively offers services or monitors users, including any relevant US state/federal and EU/EEA obligations. The legal pages in this branch are clearly marked as drafts and must not be published as final policies.

## Non-production test plan

Use test accounts and synthetic listings only; do not submit real customer data.

- Sign-up with a date that makes the user 12: blocked before any Supabase sign-up request.
- Sign-up with age 13 or older and legal acknowledgement checked: browser flow proceeds; verify no date-of-birth field is present in Auth metadata or the profiles table.
- Sign-up without legal acknowledgement: blocked.
- Sign-in: existing sign-in flow remains available without requiring a date of birth.
- Logged-out page load: verify no Google Fonts, analytics, replay, advertising, or Maps request.
- Buyer and seller map pages: verify no Maps request before the user presses Load Google Map; verify the key is restricted and no map loads when it is absent.
- Upload: valid supported image under 10 MB succeeds; unsupported type and file over 10 MB are rejected; verify Storage rejects oversize or disallowed MIME uploads independently.
- Offer API: no token returns 401; expired/invalid token returns 401; non-buyer profile returns 403; mismatched price returns 400; a valid buyer request records a pending offer only and does not charge money.
- DMCA report: do not accept real notices until the case-management, notice logging, administrator removal, counter-notice, and repeat-infringer workflow is live.
- Deletion: verify all linked data and files are handled according to the approved retention schedule before offering self-service deletion.
