# Architecture

Portfolio Forge is a React single-page app on Firebase, with one small Cloudflare Worker next to it.
Everything below describes what is **deployed today**.

## Where everything lives

| Piece | What it is | Where it runs | Source in this repo |
| --- | --- | --- | --- |
| Frontend | React 19 + Vite build (static files) | **Firebase Hosting**, project `portfolio-forge-4e0a9`, `https://portfolio-forge-4e0a9.web.app` | `portfolio-forge/` |
| Login | Google sign-in | **Firebase Authentication** | `portfolio-forge/src/firebase/config.js` |
| Database | Drafts, public copies, job tracker, feedback | **Cloud Firestore** (Spark plan), access decided by `firestore.rules` | `firestore.rules` |
| File storage | Profile pictures only | **Firebase Storage**, access decided by `storage.rules` | `storage.rules` |
| Backend (the only server code) | AI polish, star ratings, link previews, health check | **Cloudflare Worker** `portfolio-forge` at `https://portfolio-forge.ishaan-forge.workers.dev` | `portfolio-forge-worker/` |
| Worker state | Daily AI counters, one-vote-per-user rating data | **Cloudflare KV** namespace `LIMITS` | `portfolio-forge-worker/wrangler.toml` |
| AI model | Text polish | **Cloudflare Workers AI** (Llama 3.1 8B, fallback Llama 3.2 3B) | `portfolio-forge-worker/src/ai.js` |
| Free tools | ATS checker, PDF editor | The visitor's browser only. No upload, no server | `portfolio-forge/src/components/` |
| Source code | | GitHub | `IshaanMauss/Portfolio-Forge-Full-Project` |

`portfolio-forge-backend/` is an older Python Cloud Function for AI. It is **not deployed** (Cloud
Functions need a paid Firebase plan) and is kept only for reference. The Worker replaced it.

```
Visitor / user browser
 ├─ static files ────────────── Firebase Hosting (CDN)
 ├─ sign in ─────────────────── Firebase Authentication
 ├─ read/write own data ─────── Firestore + Storage  (every request checked by security rules)
 ├─ AI polish / star rating ─── Cloudflare Worker ── Workers AI, KV   (Firebase ID token checked)
 └─ ATS checker, PDF editor ─── runs entirely in the browser
```

## Data model and trust boundaries

| Data | Location | Read | Write |
| --- | --- | --- | --- |
| Editable draft | `portfolios/{uid}` | owner | owner |
| Public copy (sanitised) | `published/{uid}`, `published/{uid}/versions/{id}` | anyone, by exact id only (no listing) | owner |
| Job tracker | `tracker/{uid}` | owner | owner (200-entry cap) |
| Feedback | `feedback/{uid}` (one per user) | the author only | the author only, strict shape |
| Profile picture | Storage `profilePictures/{uid}/*` (image, under 2 MB) | anyone | owner |
| AI counters, ratings | Worker KV | Worker only | Worker only |

The browser is untrusted. Authorisation is in the rules and the Worker, never only in the UI.
A draft becomes public only when the owner clicks Save & Publish, and `sanitizeForPublic` removes
hidden sections, the address and version names first. The maintainer reads feedback in the Firebase
console, which is outside the rules.

## Security controls

- Owner-only rules for private data, deny by default, rules tests in `rules-tests/` (run in CI).
- Enforced Content-Security-Policy and other headers in `firebase.json`; no inline scripts.
- User text is escaped, URLs are allow-listed (`safeUrl`), colours validated (`safeColor`).
- The live preview runs in a sandboxed iframe.
- Worker: Firebase ID token verified, per-user and global daily limits, CORS allow-list.
- Optional Firebase App Check (set `REACT_APP_APPCHECK_SITE_KEY`).
- Production build removes `console` calls and ships no source maps.
- Security does not depend on hiding the code. The repository is public.

## Performance and cost

- Route-level code splitting; fonts self-hosted; hashed assets cached for a year, HTML always revalidated.
- Autosave is debounced and writes only when something changed; Save & Publish skips a redundant draft write.
- Public pages are read in one round trip. Link previews read four fields and are cached at the edge.
- Heavy tools run in the browser, so they cost nothing per use.

## SEO

Public pages (home, guides, about, legal, tools) are pre-rendered to static HTML at build time with
titles, descriptions, canonical links and JSON-LD, plus `sitemap.xml` and `robots.txt`. User portfolios
render in the browser; the Worker injects the right title, description and image for link previews.

## Not built yet

- Custom domain, Search Console, AdSense.
- Email job tracker (needs a domain for Cloudflare Email Routing).
- Multiple portfolio versions (code exists, switched off in `src/utils/features.js`).
- A staging Firebase project.
