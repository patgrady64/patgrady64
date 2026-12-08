# patgrady64

## Impossible Adventures Club — `/twins`

A public, JavaScript/JSX clubhouse within the existing PGDevHouse React application.

- Entry point: `/twins` (no login, password, or additional account required).
- Subpages: `/twins/library`, `/twins/read/discovery-demo/1`, `/twins/decoder`, `/twins/drawing-lab`, `/twins/detective-hq`, `/twins/vault`, `/twins/missions`, `/twins/messages`, `/twins/suggestions`, `/twins/downloads`.
- Existing `/` and `/admin` routes remain unchanged. There is no public clubhouse administration panel and no new portfolio navigation link.
- All clubhouse CSS is scoped to `.twins-club`; its source is in `frontend/src/twins/`.
- Mission completion is saved in this browser using the localStorage key `pgdevhouse.twins.progress.v1`. It is not synced across devices. Drawings can be downloaded as PNGs and are not uploaded.
- Only generic sample artwork and fictional demonstration content are included. Messages, submissions and downloads are placeholders. Anything later added to the public site should be suitable for public viewing.
- No dependency changes, Flask routes, Supabase changes, or new environment variables are required.

### Apply the update

Extract the changed-files ZIP into the existing PGDevHouse root, preserving folders and replacing `frontend/src/main.jsx` and this README. From the project root:

```sh
cd frontend
npm install   # only if dependencies are not installed yet
npm run dev
```

Visit `http://localhost:5173/twins` (use the actual port printed by Vite). Run `node --test tests/twins-domain.test.js` for the domain tests, and `npm run build` to verify the production bundle.

### Deploy

Redeploy the existing frontend using the normal workflow. Keep the host's SPA fallback to `index.html` for `/twins` and `/twins/*` so direct visits and refreshes work (do not rewrite API requests). The existing `/admin` route already has the same SPA hosting requirement. Vite's development server supplies this fallback locally. If the host does not have it configured, enable history fallback in the existing deployment configuration.

### Verification

Eight dependency-free tests passed. All new JavaScript/JSX source files and the updated entry point passed syntax parsing; all clubhouse CSS selectors were checked for scoping. The dependencies were not available in the offline build environment, so the Vite production build, icon exports and browser rendering still require local verification. The update has not been deployed.
