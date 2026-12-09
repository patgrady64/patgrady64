# PGDevHouse

Independent software and creative studio by Patrick R. Grady. The React/JavaScript frontend uses Vite; the existing Flask and Supabase backend continues to serve the project and video feeds and administration tools.

## Website revamp — December 8, 2026

- New blue/cyan visual identity based on the supplied PGDevHouse logo, responsive layouts, active navigation, mobile menu, page titles and favicon.
- `/` — studio homepage, creator introduction, and links to five dedicated spaces.
- `/youtube` — full existing video feed, newest first, searchable, with thumbnails and direct links to the channel.
- `/books` — searchable bookshelf, including Lumen Grove, Method Over Magic, Station Four and No Fixed Address.
- `/apps` — searchable and filterable catalog for apps, utilities, games and systems, including the When series, PicRoulette, PocketSeal, DevicePulse, PageNest, QueueTube, ClipCrop, SleepToggle and Meltdown.
- `/twins` — existing Impossible Adventures Club with a new visible link back to the PGDevHouse homepage. Existing activities, nested routes and browser-local progress are retained. The clubhouse remains public without a login; do not post private information there.
- `/idleverse` — dedicated IdleVerse landing page. The standalone application is not part of this repository snapshot. Its launch button appears when `VITE_IDLEVERSE_URL` is set to its actual deployed URL. Until then the page describes the project and links to its repository.
- `/admin` — existing admin dashboard retained; added a Vercel rewrite for direct access.
- Visible legacy username text is normalized to PGDevHouse. Existing GitHub/LinkedIn profile URLs and repository identifiers are deliberately unchanged so they continue pointing to the correct accounts.

### Content management

Existing `/api/projects` and `/api/youtube` requests are retained. The apps and books pages merge the database project records with local development entries in `frontend/src/site/catalog.js`. API entries with matching normalized titles replace the local entries, including their screenshots and URLs. Local entries do not advertise unverified downloads or availability. Review the draft titles, descriptions and statuses before making them public. No database schema change is required. Admin continues to manage the live registry; edits to local fallback entries are made in the catalog source. The video feed does not generate or invent videos when the backend is unavailable.

### Apply this changed-files patch

From the root of the existing local Git repository, extract the patch over the existing files. It contains only changed/new files and does not replace `.git`, the backend, existing environment files, or the dependency lockfile. Keep your current environment configuration.

```sh
unzip -o ~/Pat/Downloads/Code/PGDevHouse-Website-Revamp.zip -d .
cd frontend
npm install
node --test tests/*.test.js
npm run build
npm run dev
```

Open the local address printed by Vite. Check `/`, `/youtube`, `/books`, `/apps`, `/twins`, `/twins/library`, `/idleverse` and `/admin`. Test the mobile menu, search, filters, project details and direct reloads. `npm install` is needed if Vite is not already installed locally.

### Deployment

Keep the existing Vercel frontend project and backend settings. `frontend/vercel.json` includes specific SPA rewrites for public pages and admin, plus nested Twins routes; these do not rewrite `/api/*`. This assumes the Vercel Root Directory remains `frontend`. If the Vercel project uses a different root, make sure the routing configuration is in the configured deployment root.

Use your existing `VITE_API_URL` setting, and optionally set `VITE_IDLEVERSE_URL` to the actual deployed standalone IdleVerse URL in the frontend environment/Vercel project settings. Refer to `frontend/.env.example` for variable names. Do not commit real environment files.

After checking the build, return to the Git repository root and commit/push the changed files to the existing branch. Vercel can then deploy through its normal Git integration if configured. This patch does not deploy anything itself.

### Verification

15 dependency-free catalog and clubhouse tests passed, and all 18 JavaScript/JSX source/test files parsed without syntax errors. No new dependencies or TypeScript source were introduced. npm registry DNS access was unavailable in the patch environment, so dependency installation and the Vite production build could not complete. Browser rendering, live API responses and Vercel deployment remain to be checked locally. Existing backend authorization was not audited or changed.

## Twins clubhouse

The original public clubhouse supports `/twins/library`, `/twins/read/discovery-demo/1`, `/twins/decoder`, `/twins/drawing-lab`, `/twins/detective-hq`, `/twins/vault`, `/twins/missions`, `/twins/messages`, `/twins/suggestions`, and `/twins/downloads`. Mission completion remains in the browser's `pgdevhouse.twins.progress.v1` localStorage key; it is not synced between devices. Drawings can be downloaded as PNGs and are not uploaded. Messages, submissions and downloads remain preview placeholders. The original eight domain tests are preserved.


## Bookstore update — December 8, 2026

### Public content and prices (USD)

| Book | Price | Free preview |
|---|---:|---|
| Lumen Grove | $9.99 | Part 1: System Crash, all seven chapters |
| No Fixed Address | $9.99 | Chapter 1: The Cost of Tomorrow; Chapter 2: Rules of Engagement (no prologue) |
| Method Over Magic | $14.99 | Introduction and complete Step 1: Evidence, including its exercises |
| Station Four | Coming soon | No preview or purchase |
| No Clean Hands | Coming soon | No preview or purchase |
| Fiction Collection | $14.99 | Both fiction books above |

The two fiction titles automatically become the discounted bundle if both are added to the cart. `/books` now leads to the dedicated bookstore; detail pages, sample and full readers, account, cart and library are nested under `/books`. The reader saves section progress, theme and font size locally. Online reading uses text extraction, not a reproduction of the print layout; tables and workbook formatting should be reviewed against the manuscripts. No Fixed Address now has an illustrated digital storefront cover. Station Four and No Clean Hands also have illustrated covers and dedicated coming-soon pages.

### Install (website ZIP only)

Extract PGDevHouse-Bookstore-Update.zip into the existing repository, preserving folders. This cumulative patch also includes the previous website revamp. Install frontend dependencies and run `node --test tests/*.test.js`, `npm run build` and `npm run dev` in `frontend`. The backend has one added dependency, Stripe; reinstall `backend/requirements.txt` in your existing Flask host/virtual environment. Do not put secret keys in Vite environment variables, frontend source, or Git.

### Before customer registration or checkout

Checkout is disabled by default. **Do not enable customer signups in Supabase until the new backend admin authorization and database protections are deployed and tested.** The former admin dashboard accepted any authenticated account; the new server checks an explicit administrator UUID on every `/api/admin/` request. The admin dashboard will deny access until the correct UUID is configured.

1. Back up your Supabase database. In Authentication > Users, copy your existing administrator account's UUID. Set `PGDEVHOUSE_ADMIN_USER_IDS` on the Flask backend to that UUID (comma-separated for multiple administrators). Verify access with your own admin account and denial with an ordinary account.
2. Run `backend/bookstore.sql` in Supabase SQL Editor after reviewing it. It creates the purchase table and private bucket, blocks browser reads/writes of the private bucket and blocks browser writes to the portfolio tables/assets; the existing service-role backend still performs portfolio management. Review all existing RLS policies, grants, RPC functions and storage policies for customer access before allowing signups. Check that no old public book downloads remain in the portfolio assets or database.
3. Keep `PGDevHouse-Private-Book-Editions.zip` OUTSIDE the Git repository. Extract it elsewhere. In the Supabase Storage dashboard, upload each of its three slug folders with the exact names and files preserved to the **private** `bookstore-private` bucket. Each folder holds a PDF, EPUB, and reader.json. Never upload these files to `frontend/public` or a public bucket. Confirm the files cannot be accessed anonymously.
4. Configure the backend environment using `backend/bookstore.env.example`: `BOOKSTORE_SITE_URL` is the actual frontend HTTPS origin, `STRIPE_SECRET_KEY` is the Stripe **test-mode** secret key, and `STRIPE_WEBHOOK_SECRET` is the signing secret for the backend webhook. Existing `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` remain server-only. Set the frontend's existing `VITE_API_URL` to the actual deployed Flask API origin if needed.
5. In Stripe test mode, register the webhook at YOUR_FLASK_BACKEND_URL/api/bookstore/webhook for checkout.session.completed and checkout.session.async_payment_succeeded. Copy the signing secret into the backend environment. Prices are server-controlled integer USD cents. Only verified paid events grant library access. Confirm payment amounts and order rows.
6. Configure Supabase email confirmation, site URL, redirect allowlist for `/books/library`, and a suitable production email provider. Enable customer registration only after the admin and RLS checks pass. For testing, set `BOOKSTORE_CHECKOUT_ENABLED=true` with TEST credentials. Use Stripe test cards, verify a paid individual purchase, bundle purchase, failed/cancelled payment, duplicate webhook, and denial of another customer's library/download. The library offers manual refresh for webhook delays.
7. Before accepting real money, review PDF and EPUB formatting, manuscript publication rights, refund policy, tax obligations, accessibility, account recovery and receipt settings. The Stripe dashboard provides sales history; email receipts require Stripe receipt settings. Refund revocation is currently manual via the bookstore_orders.revoked field; automatic refund/dispute handling and a dedicated bookstore admin editor are not yet implemented. Switch to live keys and a live webhook only after all checks pass and Stripe has approved your account.

### Verification

19 Node tests passed (15 existing plus 4 bookstore tests), including exact preview heading boundaries and bundle pricing. New/changed JavaScript/JSX files parsed successfully; Python source compiled and backend payment-rule assertions passed. EPUB archive integrity checks passed and all three PDFs opened via pdfinfo. Full visual proofing, actual Vite production build, Supabase migration, customer signups, live/test checkout, webhook delivery, and browser integration remain unverified. No deployment was performed.

## Storefront cover and upcoming novels update — December 8, 2026

- Added a separate Coming soon section to `/books`, with spoiler-free descriptions and individual pages at `/books/station-four` and `/books/no-clean-hands`. No release dates, prices, preorders or samples have been invented for either unfinished book.
- Added generated digital front covers for No Fixed Address, Station Four and No Clean Hands; the original Lumen Grove and Method Over Magic covers remain unchanged. These are storefront JPEGs, not print-ready wraparound covers. The private PDF/EPUB editions are unchanged.
- The cumulative `PGDevHouse-Bookstore-Covers-Update.zip` includes the prior website and bookstore updates, so extract only this newest ZIP over the repository root. Never extract the separate private editions into the repository. Existing checkout setup and exact sample boundaries are unchanged.
- Verify `/books`, each of the five book detail routes, the three sample readers, the bundle and mobile rendering. Both coming-soon titles must stay out of checkout.

## Password recovery update — December 8, 2026

- Added `/books/reset-password`, password reset requests, authenticated password changes with confirmation, and a global Supabase PASSWORD_RECOVERY listener to handle emails that land on the homepage.
- Existing sign-in page links to recovery. Existing signed-in accounts may change their own password. No customer registration or checkout settings changed.
- Allow `http://localhost:5173/books/reset-password` and `https://pgdevhouse.vercel.app/books/reset-password` in Supabase Authentication URL Configuration. The existing `/books/:path*` Vercel rewrite covers the route.
- Install this incremental patch at the repository root after the Covers Update and YouTube Fix. Restart Vite. Test a new recovery email, change the password, sign out and sign back in. No real account recovery or payment has been performed in the development environment.

## Online reader fix — December 8, 2026

- Full editions now use the authenticated Flask `GET /api/bookstore/reader/<book>` endpoint. The server checks the signed-in account's ownership, reads the existing private reader.json using the server-side Supabase client, and returns JSON with the existing no-store policy. The frontend renders it without a storage redirect or attachment navigation.
- Library actions clearly distinguish Read online, Download PDF and Download EPUB. Free previews, saved reading position, font size, theme, password reset, payment/webhook logic and signed PDF/EPUB download URLs are unchanged.
- Apply the incremental reader fix at the repository root after the password reset patch. Restart Flask and Vite. No new dependencies, migration, upload, or payment is needed. Existing local edits to the two replaced source files should be reviewed before extracting.
- Test a purchased book and a free preview; sign out and confirm the full reader requests sign-in; sign in and try a book not owned (403); confirm the separate downloads still work. Browser and live storage behavior must be verified locally.

## Reader chapter correction — December 8, 2026

The separate reader chapter and verification patches replace the three private reader.json files with 30, 39 and 13 sections respectively and update the public samples. Keep the private editions outside Git. The user confirmed storage verification and successful browser reading.

## Stripe Tax integration — December 8, 2026

- Adds optional `BOOKSTORE_TAX_ENABLED=true` to the existing backend .env (defaults to off). Do not change the Stripe API key or webhook secret. Use only sandbox keys until production readiness is confirmed.
- New Checkout Sessions use automatic tax, required billing address, exclusive prices, customer creation, and the permanent downloadable ebook classification `txcd_10302000` (confirm applicability to the catalog before production). The cart shows a subtotal and a tax-at-checkout notice. Stripe calculates tax; the site does not hardcode rates.
- The versioned webhook validates a paid USD subtotal against server catalog prices, complete automatic tax, nonnegative integer tax, no discounts/shipping, and exact total = subtotal + tax. Legacy v1 sessions remain supported. Existing webhook signatures, idempotent inserts, ownership checks and reader/download functionality remain unchanged.
- Back up the database and stop Flask before running `backend/bookstore_tax.sql` in Supabase SQL Editor. This transactional migration adds and backfills subtotal_cents and tax_cents; amount_cents now represents the total actually paid. It preserves orders and constraints on ownership. Install the patch at repository root, then enable the flag and restart Flask and Vite. Do not roll back to old backend code after the migration without a compatible schema migration; disable the tax flag instead. Keep the updated webhook for already-created taxed sessions.
- Tax registration is required for tax collection in a jurisdiction. Use only sandbox registrations to test (Stripe recommends Idaho or New Jersey); do not register for real tax collection based on this test. Check an unowned title, use Stripe's 4242 test card, and confirm that the Checkout tax line, signed webhook and database totals agree. Confirm the payment's taxability reason in Stripe's dashboard. A zero-tax purchase does not prove nonzero-tax fulfillment.
- Verify with `cd backend && python -m unittest discover -s tests -v`. Thirteen dependency-free unit tests passed; Python compiled. A real Stripe payment, Supabase migration, registration and browser build still require local testing. The connected ChatGPT Stripe sandbox differs from the backend sandbox, so no Stripe account settings were changed here. No new dependencies, frontend secrets, private book files, or live payments are included. Stripe-hosted checkout shows the tax breakdown; automatic purchase confirmation emails and customer receipt configuration remain separate future work. Sandbox/live purchase isolation remains a production blocker.

## Bookstore sales administration — December 8, 2026

- The user confirmed a correctly taxed sandbox purchase and matching order totals, and previously confirmed that unauthorized access and duplicate webhook tests passed.
- Adds a read-only sales dashboard at `/books/admin`, with a conditional Sales admin link in the bookstore navigation. Every sales request validates the Supabase bearer token server-side and checks the existing `PGDEVHOUSE_ADMIN_USER_IDS` allowlist before querying orders. No admin role is accepted from browser input. The existing library endpoint adds only a boolean for the signed-in user's own admin access.
- Server-side filters support full customer UUID, Checkout Session ID or PaymentIntent ID, book, access status and UTC date range. The dashboard paginates 50 orders and displays gross subtotal, tax and payment totals for the current page, not lifetime revenue or net earnings. CSV exports only the current page with formula-injection protection. Customer email lookup, net sales, refund execution and automatic access revocation are deferred. Do not issue refunds until reconciliation is installed.
- Apply this incremental patch at the repository root after the Stripe Tax Update. Review any local changes first. No migration, dependency, credential, webhook listener or Stripe setting changes are required. Restart Flask and Vite. Keep sandbox mode enabled. Verify that the administrator sees the sales link, filters and CSV; anonymous visitors must receive 401 from the sales API and ordinary authenticated users must receive 403. Existing payments, tax and book delivery code is retained.
- All 17 dependency-free unit tests (13 existing payment-rule tests and four new admin-helper tests) passed; Python compilation and JSX transpilation syntax checks passed. Actual Flask/Supabase requests, Vite production build, browser rendering and an ordinary customer's access denial have not been tested here. No production deployment or Stripe mutation was performed. Sandbox/live data separation remains a launch blocker.

## Sandbox refund management — December 8, 2026

- User confirmed signed-out and signed-in non-admin access denial. Adds sandbox-only automatic full refunds for newly paid orders within 120 seconds of the Stripe payment confirmation event, before any full-content request (online reader, PDF, EPUB or legacy reader URL). Opening the full reader also ends eligibility because the browser receives the entire book. A request ends eligibility even if delivery subsequently fails; support can review such cases. Free samples do not count. Orders containing multiple books must be refunded as a whole. Historical orders without a recorded payment timestamp cannot be automatically refunded. Already downloaded files cannot be recalled.
- Stop Flask and Vite, review local changes, back up Supabase, extract the patch into the repository root and run `backend/bookstore_refunds.sql` in Supabase SQL Editor. The migration adds fields and two service-role-only SQL functions; it does not delete orders. Do not start the patched backend before this migration. Keep the patched backend after migration; do not revert to an old backend that bypasses access marking. Enable `BOOKSTORE_REFUNDS_ENABLED=true` in backend/.env for testing, with the existing sandbox key. Automatic refunds are hard-blocked for live keys. Set the flag false to disable new automatic refund requests while retaining access protection and reconciliation.
- Restart the Stripe listener using the backend's test key and events `checkout.session.completed,checkout.session.async_payment_succeeded,refund.created,refund.updated,refund.failed,charge.refunded`. Check the signing secret against backend/.env; restart Flask with `env -u STRIPE_WEBHOOK_SECRET python app.py`, and Vite with `npm run dev`. Status should show `refunds_enabled:true`.
- Customer order history is scoped to the authenticated UID, limited to the latest 100 orders. The countdown is advisory; SQL atomically checks owner, payment timestamp, refund state and content access, and claims the row before Stripe is called. The amount comes from the stored order total including tax. The Stripe call uses a stable idempotency key. Successful full refunds revoke access; pending or ambiguous refunds hold access and require review. No automatic retry after an ambiguous failure. A server crash after claiming a refund can leave an order held: review the exact payment in Stripe before any manual action. Do not manually clear the hold unless no refund was issued or pending. Stripe dashboard refunds may be used for sandbox exceptions; webhook reconciliation sums successful refunds and revokes fully refunded orders. Partial refunds do not revoke access. No administrator refund button yet, no live refunds, no refund policy legal review, no dispute automation or production reconciliation job. Admin reporting shows page-level gross payments, successful refunds and net payments before fees; tax remains gross, not refund-adjusted. Existing old sandbox refunds may require reconciliation if events predate installation.
- Test with a new ordinary customer account: buy an unowned book, refresh library immediately, request full refund before reading or downloading and within 120 seconds. Check refund succeeded in Stripe, order revoked in Supabase and reader/download denied. Then repurchase, open full reader and verify refund is blocked. Use another purchase to verify expiration at 120 seconds. Check duplicate requests do not produce another refund, cross-account requests fail, and admin sees refund details. Test a taxed refund against the same payment's full amount. Test direct API denial in addition to the visible UI. Never use real card details. The refund policy is voluntary only; statutory rights and defective delivery remedies remain unaffected. Review applicable consumer laws and international checkout restrictions before launch.
- 23 dependency-free unit tests passed (17 prior, six refund tests); Python compilation and JSX transpilation syntax checks passed. SQL execution/concurrency, Flask integration, actual Stripe refund events and browser behavior still require local testing. No Stripe or Supabase changes performed here. Sandbox/live data separation and reliable recovery for stuck refund claims remain launch blockers.

## Account-isolated shopping carts — December 8, 2026

- Fixes the shared `pgdh.cart` browser storage key reported by the user after switching from the owner to a test customer. Uses per-Supabase-UID `pgdh.cart.v2.user.*` keys and a separate guest key. The legacy cart has no ownership metadata and is deliberately discarded; no order or purchase is deleted. A guest-to-signed-in transition merges the guest cart into the destination account and clears the guest cart after a successful write. Signing out and switching accounts never copy another account's items. Initial authenticated page loads do not import a guest cart. Cart state is hidden until the current identity has loaded, and storage failures do not prevent browsing.
- Apply after the Refund Update. Replaces only Store.jsx and README.md, adds cartStorage.mjs and its standalone Node tests. No backend, Supabase, Stripe or dependency changes. Browser-local carts are not synced across devices; same-account simultaneous tabs may not update each other immediately. Verify account switching, refresh and guest checkout manually. This fix does not automatically remove purchased items from carts; backend duplicate-purchase checks remain in force.
- Run `cd frontend && node --test tests/cartStorage.node.mjs`. Six storage-helper tests and JSX syntax checks passed; React/browser integration still needs local testing.

## Android apps showcase and inquiries — December 8, 2026

- The public Apps page now displays exactly SinceWhen, PicRoulette and DueWhen, independent of the general database project feed. Descriptions use known app features, and monogram illustrations are not official app icons. Other projects remain in the database; no records are deleted. The home Apps card is updated, and bookstore, YouTube, Twins and IdleVerse routes are unchanged.
- The inquiry form requires name, email, app and message and sends to the fixed recipient pgdevhouse@gmail.com through a dedicated Flask endpoint. It never sends to an address supplied by the visitor; Reply-To uses the visitor's validated address. No login is needed. The form displays success only after SMTP accepts the email. Visitors can also use the direct email link if delivery fails.
- Extract into the repository root, review local changes, and run `python3 apply_apps_update.py` from that directory. The installer makes small idempotent integrations into existing App.jsx and backend/app.py instead of replacing either file. It expects the previous catalog and Flask startup markers and stops before integration changes if they are missing. New files are added, including the README and tests. Restart Vite and Flask after installation.
- To enable email, sign into pgdevhouse@gmail.com, enable Google 2-Step Verification if necessary, and create a dedicated app password at https://myaccount.google.com/apppasswords. Set `PGDEVHOUSE_INQUIRY_APP_PASSWORD` in backend/.env (not the frontend and never commit it). Do not use or disclose your ordinary Google password. Restart Flask. If app passwords are unavailable, use a transactional mail provider or OAuth integration instead. No actual email has been sent by this patch; SMTP acceptance is not a guarantee of inbox placement. Test locally with a non-sensitive inquiry and check the mailbox. Production requires a deployed backend, the environment secret, SMTP egress, and the correct VITE_API_URL.
- Includes fixed recipient, input validation, length limits, honeypot, and bounded in-memory limits (5 accepted attempts per IP per hour, 30 per process per hour). A reverse proxy may group visitors under one IP. Before public launch, add durable/shared rate limiting and bot protection and review the privacy notice. No new dependencies, Stripe changes, migrations, or receipt changes. The earlier refund manual tests remain deferred.
- Verify from backend with `python -m unittest discover -s tests -v` (eight new dependency-free inquiry tests). Test the page on desktop/mobile, check that only the three apps display, each button selects the correct app, an invalid inquiry is rejected, and an actual submission arrives in Gmail with correct Reply-To.

## Bookstore prelaunch mode — December 8, 2026

- Default-closed sales on both frontend and backend: checkout requires `BOOKSTORE_LAUNCH_ENABLED=true` AND existing `BOOKSTORE_CHECKOUT_ENABLED=true` on the backend, plus `VITE_BOOKSTORE_LAUNCH_ENABLED=true` at frontend build time. Leave both new flags unset or false for the public preview launch. Existing library, payment reconciliation and private content authorization are not removed. Previously created Stripe Checkout Sessions are not automatically expired; no live payment keys should be deployed.
- The Books page preserves the catalog and free preview files, including preview-end navigation, and shows Coming soon / More information instead of purchase controls. The inquiry form uses the same fixed Gmail recipient and validation/rate-limit infrastructure as the Apps page, with an independent book allowlist. It requires the preceding Android Apps update and its Flask blueprint registration. Both forms need a reachable deployed backend and the existing server-only Gmail app password; direct email is provided as a fallback. No actual email sent or live deployment performed.
- Apply at repository root after the Apps update, restart Flask and Vite. Leave checkout and refunds disabled in the backend .env for prelaunch. Public Vercel deployments must not use a localhost VITE_API_URL; configure a public HTTPS backend before expecting inquiry submissions to work. Preserve public sample JSON only; never commit full editions, reader.json, credentials, .env files, temporary password reset scripts or virtual environments. Inspect staged changes before pushing. Sandbox refund testing remains deferred; production data isolation and final security checks remain outstanding.


## Fiction and nonfiction bookstore shelves — December 9, 2026

- `/books` now has separate Fiction and Nonfiction sections. Fiction contains Lumen Grove, No Fixed Address, the existing Fiction Collection bundle, and a Coming soon subsection for Station Four and No Clean Hands. Nonfiction contains Method Over Magic. The explicit `category` field in `frontend/src/bookstore/catalog.js` controls placement for future titles, independent of genre and release status.
- Responsive two-column shelves become single-column on mobile. Existing covers, descriptions, prices, preview routes, purchase gating, library, and inquiry form are preserved. No backend, dependency, environment or database changes. Extract the changed-files-only patch into the repository root and run `cd frontend && node --test tests/*.test.js tests/*.node.mjs`, then `npm run build`. Check `/books` on desktop and mobile before pushing.

- Verification: all 30 Node tests passed (including three new shelf tests), and the updated JSX and CSS parsed successfully. Vite production build and browser rendering were not run in this environment; verify locally.

## The Quiet Rebuild — December 9, 2026

- The public Books page keeps Fiction and Nonfiction preview shelves and places No Clean Hands (fiction) and The Quiet Rebuild (nonfiction) side by side in a shared Coming soon section, stacked on small screens. The Quiet Rebuild has a temporary cover, working subtitle The Art of Starting Over, provisional description, and detail page. Neither upcoming book can be purchased or previewed. Station Four is removed from the public catalog and inquiry choices; its original artwork and manuscript are not deleted.
- The backend inquiry allowlist now accepts The Quiet Rebuild instead of Station Four. Deploy the backend change as well as the frontend; no database, Stripe, dependencies or environment changes are needed. Apply the changed-files-only ZIP at the repository root after the shelf update (the patch also contains the shelf files).
- Verification: 31 frontend Node tests and 12 backend inquiry tests passed. The production build, live site appearance and email delivery require local/deployed verification.

## Backend status dashboard — December 9, 2026

- Adds a responsive public, read-only dashboard at the Flask root `/`, a lightweight liveness endpoint at `/api/health` (HTTP 200 when Flask responds), and a readiness endpoint at `/api/health/ready` (200 if checks pass; 503 otherwise). The dashboard stays viewable during a probe failure. The existing Supabase client still requires valid startup configuration; if Flask cannot initialize, even liveness will fail.
- Readiness checks the registration of both inquiry POST routes, presence of the Gmail app password, and a real read-only `projects.id` query via a separate Supabase client with a four-second PostgREST timeout. Results are cached for 60 seconds per warm process, including failures. No row contents, secret values or upstream error details are exposed. The dashboard links to existing bookstore settings, not a Stripe connectivity check. It does not authenticate with SMTP, send email, verify frontend configuration or check every table; use the live website's forms to verify actual inbox delivery. Public status is not an administrator console. No new dependencies, database writes, migrations or environment variables.
- Extract the changed-files-only patch at the repository root after the Quiet Rebuild update. Run `cd backend && python -m unittest discover -s tests -v` with the existing backend virtual environment activated, and `python app.py` for local testing. Visit http://localhost:5000/ or the deployed backend's production URL, not the frontend URL. Commit the four changed files and push to GitHub; verify the backend Vercel deployment and submit real test inquiries from the Books and Apps pages.
- Verification: all 41 backend tests passed, including six new tests using Flask's test client and mocked database checks. Python syntax checks passed. Full application startup with the Supabase/Stripe SDKs, browser rendering, live database connectivity and Gmail delivery were not tested in this environment. No live deployment was performed.


### 2026-12-09 — Inquiry SMTP transport troubleshooting

- Use Gmail SMTP port 587 with certificate-validated STARTTLS before authentication instead of implicit TLS on port 465.
- Log the failed SMTP stage and exception class only; retain fixed recipient, Reply-To, validation and rate limiting.
- Do not report failure if the message was accepted and only SMTP QUIT fails.
- Existing `PGDEVHOUSE_INQUIRY_APP_PASSWORD` remains required. Redeploy the backend and verify live inquiry delivery; mock tests do not establish Gmail connectivity.

### 2026-12-09 14:26 UTC — HTTPS inquiry delivery

- Replaces Gmail SMTP in both inquiry endpoints with a server-side HTTPS POST to Formspree. Existing frontend API URLs, form UI, validation, book/app allowlists, honeypot, and process-local rate limiting remain unchanged. A submission is acknowledged only when the provider returns a successful JSON acceptance response; no automatic retries on uncertain delivery. Logs contain provider HTTP status or exception class, never message contents or the configured form identifier. No new Python dependencies.
- Create a Formspree account and a form with verified target email `pgdevhouse@gmail.com` and email notifications enabled. Set `PGDEVHOUSE_FORMSPREE_FORM_ID` in the backend Vercel project's Production environment to the ID portion of `https://formspree.io/f/<id>`, not the full URL. For local testing set the same variable privately in backend/.env. Remove the obsolete `PGDEVHOUSE_INQUIRY_APP_PASSWORD` after deploying this version and revoke the dedicated Gmail app password if unused elsewhere. Do not commit .env files. The target is controlled by the Formspree account, not by visitors. Keep automated replies off unless intentionally configured; review provider privacy and spam settings because visitor messages are processed by Formspree.
- Backend dashboard checks the new configuration and continues to distinguish configuration from verified delivery. Redeploy only the backend after setting the variable. Submit one Books and one Apps test inquiry and verify the provider's submission archive, Gmail inbox and Reply-To address. The free plan is limited to 50 submissions per month and is described by Formspree as a testing/development plan; review the plan before relying on it for production volume. Provider acceptance is not proof of inbox delivery. No live Formspree account or Gmail delivery was tested.
- Verification: all 47 backend unit tests passed using mocked provider calls and Flask test clients. No full application startup or live deployment performed. Apply this changed-files-only patch after the SMTP and backend dashboard updates.

### 2026-12-09 14:53 UTC — Website privacy notice

- Adds `/privacy` with responsive contents navigation, dated notice, contact details, disclosures for inquiries, Supabase account access, conditional Stripe checkout, browser storage, Google/YouTube thumbnails, Vercel hosting, retention, security, family activities and privacy requests. Adds Vercel rewrite for direct URL access and links from the common footer, both inquiry forms, bookstore sign-in and the standalone clubhouse shell. Form links open in a new tab so unsent messages are preserved. No new dependencies, analytics, consent tracking, database or backend changes.
- The notice reflects the inspected source plus the prior Formspree update, not a legal compliance certification. Before publishing, confirm actual Vercel analytics/log settings, Supabase regions and retention, Formspree plan/archive/notification settings, Gmail retention and the no-sale/no-marketing commitments. Define and follow a real deletion/retention process. Review applicable children's privacy requirements for the child-oriented clubhouse, including hosting and any automatically initialized services; a privacy notice alone does not establish COPPA compliance. Review contact-address/phone and any other jurisdiction-specific requirements with qualified counsel. Review separate Android app and independently hosted IdleVerse policies separately. Update the notice when practices change.
- Apply after the prior book and HTTPS inquiry patches. From frontend run `node --test tests/*.test.js tests/*.node.mjs` and `npm run build`. Verify direct `/privacy` loading and refresh after Vercel deployment, footer and form links, mobile layout, clubhouse family anchor and account link. All 35 Node tests passed (four new source/config checks); JSX and CSS syntax checks passed. Full Vite build, actual browser rendering, deployed service settings and legal compliance were not verified here.

### 2026-12-09 17:03 UTC — Formspree request compatibility

- Adds the fixed public website Referer header to HTTPS submissions for both Books and Apps, matching the successful direct curl request confirmed by the site owner. Formspree domain restrictions use this header. This is a targeted compatibility change, not proof of the cause of the deployed 503. Adds a sanitized warning when a JSON response does not confirm acceptance. Existing validation, fixed destination, no-redirect behavior and rate limits remain unchanged. No new dependencies or environment variables.
- The owner confirmed a direct Formspree request returned HTTP 200 with `ok: true` and the email arrived. The deployed backend request still requires verification. Run `cd backend && python -m unittest discover -s tests -v` in the local virtual environment, push and verify the backend deployment, then submit a test from each frontend form. Twelve inquiry tests passed here; three Flask route tests could not run successfully because Flask is not installed in this environment. No live backend delivery tested.


### December 9, 2026 — Direct browser inquiry delivery

- Books and Apps now send directly to the Formspree submission endpoint from the browser, bypassing the unresolved Flask-to-Formspree 503. This uses the public form ID, not a secret or API key. Set `VITE_FORMSPREE_FORM_ID` in the **frontend** Vercel Production environment to the same ID used in the backend. Keep `VITE_API_URL` for other services and redeploy the frontend. No new dependencies. The existing Flask inquiry routes remain as legacy endpoints; the backend status dashboard checks those routes, not direct browser delivery.
- Browser validation and honeypot are retained; server-side protection for these browser submissions is now Formspree's responsibility, not Flask's allowlist or process-local rate limiter. Enable provider spam protection and restrict the production domain where supported; test the AJAX submission with any CAPTCHA settings. The privacy page reflects direct delivery. No automatic retry on uncertain submission, and form fields remain after failures.
- The owner confirmed direct curl delivery; browser delivery remains unverified until the frontend deploys. Run `node --test tests/*.test.js tests/*.node.mjs` and `npm run build` in frontend. Verify both forms, the provider submissions and Gmail inbox. A successful response confirms provider acceptance, not inbox delivery.
