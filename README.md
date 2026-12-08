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
