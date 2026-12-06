# CONCEPT — Engineering, Trading & Project Management
Developed for Mavvix Software. Bilingual industrial corporate website with SQLite-backed CMS, lead management and media library.

## Runtime
Node.js 22.13+ (native `node:sqlite`; no separate database service). Next.js 16 App Router runs the shared server-side HTML renderer and API through a Node runtime catch-all Route Handler. The interface uses semantic server-rendered HTML, CSS, SVG and progressive JavaScript rather than a React component tree. The dependency-free preview adapter runs the same rendering/database/API modules for local verification.

## Run locally
```bash
cp .env.example .env
# Replace the example values with a unique administrator password (12+ characters)
# and an independently generated SESSION_SECRET (32+ characters).
# Generate a secret: openssl rand -hex 32
npm install
npm run dev
```
- Arabic: http://localhost:3000/ar
- English: http://localhost:3000/en
- CMS: http://localhost:3000/admin (password set in .env; no hard-coded credentials)
- Database initializes and seeds on first run at `data/concept.sqlite`.
- Dependency-free local adapter: `npm run preview` (binds to 127.0.0.1).
- Tests: `npm test` (uses temporary isolated database and upload directory).
- Offline static export: `node scripts/export-preview.mjs /path/to/export`.

## Deploy (Linux / Forge)
Use a Node 22+ server, install dependencies, set `.env` in the application root, then run `npm run build` and `npm run start -- --hostname 127.0.0.1 --port 3000` behind the existing Nginx TLS reverse proxy. Run with a process supervisor (systemd or PM2) and enable auto restart. Set `COOKIE_SECURE=true` for HTTPS. Set `SQLITE_PATH` and `UPLOAD_PATH` to writable persistent paths outside the release directory, owned by the app user. Back up SQLite using its backup API / consistent SQLite backup, plus the upload directory. Do not copy a live WAL-mode database as a lone file. Do not expose `.env`, source files, or the database via Nginx. Restrict trusted reverse-proxy forwarding headers and set request body limits appropriate for the 20 MB media cap. Use one Node instance for the current SQLite/rate-limit design. Configure HTTPS and test the login before client handover.

## CMS
Admin can manage brand name, logo, contact and social details, colors, hero and about imagery, home sections, page hero images, bilingual content and common UI copy, navigation, SEO title/description, service records, project records, products, articles, FAQ, process stages, uploads, enquiries and their pipeline status, and content audit history. Image fields support choosing or uploading a local asset. Lists can be added, deleted and reordered. Some nested technical fields (e.g. navigation or feature arrays) use JSON editors. Layout structure, fixed code and application behavior require code changes; this is not an arbitrary drag-and-drop website builder. No automatic email delivery or WhatsApp API message sending is configured. WhatsApp opens a direct chat link; the quote form saves to SQLite.

## Source and publication notes
See `docs/CONTENT-SOURCES.md`. The supplied profile contains project budgets, so the profile download is intentionally disabled until the customer approves a public version. Upload an approved PDF in Media, set profileUrl to its returned path and enable profileEnabled. The full source PDF is not part of public assets. Verify authorization to display company/client names, photographs and certificates, and confirm phone, domain control, and final privacy terms before publication. Illustrative profile artwork is not represented as a completed project. The footprint calculator is not a structural design, engineering assessment or cost estimate.

## Verification state
9 automated test groups passed using the native Node adapter/shared request handler, including all 72 bilingual seeded routes, authentication, quote persistence, CMS changes, project CRUD, uploads, audit and origin checks. npm registry DNS and browser URL access were restricted in the authoring environment, so Next.js installation/build and real browser visual/interactivity checks are outstanding. Run `npm install`, `npm run build`, and `npm run dev` or production start on a connected host and perform a browser check at 375/768/1440 px in both languages, including a real form submission and login. The static offline preview intentionally cannot submit enquiries or access CMS. No public deployment or Git push was performed.

## Version 2.0 — expanded site and visual CMS
- 100 static preview routes (50 per language), 21 profile project records, 12 service pages, 8 editorial articles, 14 reorderable homepage sections, and 3 editable hero slides by default.
- Studio includes brand/contact settings, slide enable/order/timing, navigation/footer link management, section visibility/order, rich content, cover/gallery images, multi-file media uploads, and a real lead pipeline/dashboard. Text editor supports headings, bold, italic, underline, lists, quote and internal image insertion. Rich HTML is allowlisted when rendered.
- `npm run preview` is a local Node/SQLite development fallback (not a Next.js production build). Set `ADMIN_PASSWORD` and `SESSION_SECRET` in `.env` first. Open `http://127.0.0.1:3000/ar` and `/admin`. Use `npm install && npm run build && npm run start` on a deployment environment with npm access.
- Fresh installs receive expanded seed content. Existing databases retain their project/service/article collections and get new settings on migration from v1; back up and merge desired v2 content manually to avoid overwriting client edits. No production credentials included.
- The browser was blocked by environment policy during direct navigation; the attempted set-content rendering produced a blank capture and is not a visual QA pass. Next production build has not been verified in this environment. Run desktop/mobile browser checks and verify WhatsApp ownership, client logos/project permissions, and final content before publishing. Offline previews cannot save leads or administer SQLite.
- Layout templates and some structural rules are code-defined; CMS edits site content/configuration, not arbitrary source code or a drag-and-drop layout builder. The dashboard measures stored enquiries, not live web traffic.

## v2.1 — release verification
- `npm run seed`: explicit repeatable SQLite initialization. Existing content records, uploaded media, and leads are preserved. Missing settings defaults are merged transactionally; legacy hero settings are migrated. Existing collections are not overwritten.
- `npm test`: 14 test groups, including reseeding and legacy migration. `npm run test:smoke`: 100 bilingual routes over HTTP, static assets and admin authorization (set `SMOKE_URL` if needed).
- `.github/workflows/ci.yml`: install, unit/API tests, repeatable seed, Next production build, HTTP smoke and Playwright browser checks. Browser checks are authored but not verified locally because Chromium navigation is restricted. The Next build is also pending because npm dependencies are unavailable locally. No lockfile was generated; generate and commit one after the first successful install.
- Source and media are provided in the release package. Never commit the source client profile PDF, production data or `.env`. Confirm permission for client photos and names before publishing; the repository is currently public.
