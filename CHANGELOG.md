# Changelog

All notable changes, newest first. Earlier history (Oct 2025) is in `git log`.

## 2026-11-28
- Fix missing profile picture on web resume (drop crossOrigin), hide starter subtitle, tidy contact separators (`51f1369`)
- Idempotency and egress: single-flight save, skip redundant writes/reads, one feedback entry per user, tracker dedupe, parallel public read (`81ef71f`)
- Security hardening: enforce CSP + more headers, remove admin feedback UI and 3D toggles, lock feedback reads, App Check (optional), strip console, security.txt (`2282b2d`)
- Picture editor as a full pop-up (portal): large square preview, compact tools, pinned actions (`ca3f727`)
- Mobile polish: landing, editor, tools, public page, safe areas, landscape, touch targets (`32857c3`)
- Profile picture editor: preview, crop, zoom, rotate, flip, brightness/contrast before upload (`b25b9ef`)
- Style resume layout controls in the dashboard panel (own stylesheet) (`2511b5f`)
- Add real star-rating aggregate (Worker KV, one vote per user, public only after threshold) (`d830dca`)
- Align landing and About copy with single-portfolio mode (`3c5da61`)
- Fix AI enhance (retired model, route match) and redesign public portfolio page (`d89e7cd`)

## 2026-11-12
- Brand identity: real logo, favicon set, social preview image (`69171b6`)
- Update dependencies with npm audit fix (react-router and transitive fixes) (`5b344b9`)
- Migrate from Create React App to Vite and Vitest (`898fd66`)
- Add security rules emulator tests, CI job and Dependabot (`faf26fb`)
- Text-native resume PDF with layout controls and live preview (`9e2e4f8`)

## 2026-11-11
- Advanced SEO and AdSense readiness (`25c11fe`)
- Add GPU particle universe: morphing hero and scroll-driven public backdrop (`75b59cf`)
- Accept PDFs by content, not file name or MIME type (`5d1558c`)
- Always revalidate SPA HTML; cache only hashed assets and the versioned PDF worker (`5932cec`)
- Fix PDF reading (serve pdf.js worker untouched), add drag and drop to PDF tools, paint public page background (`8ece4fd`)
- Set Firebase project alias and Worker KV namespace id (`c3355f8`)
- Port feedback, item editing, resume toggles, portfolio link and image compression from main onto hardened code (`83f218a`)
- Merge remote-tracking branch 'gh/main' into hardening/phase-0 (`1364f44`)
- Harden rules, GitHub import and headers; add cookie/import privacy text (`5dc6bfd`)
- Update README feature list (`c3ff97c`)
- Add edge Worker (link previews, security headers, AI gateway), job tracker, GitHub import docs (`6a7b230`)
- ATS v2 (parser view, phrases, evidence, before/after) and 3D portfolio constellation (`170d9e5`)
- Add resume-PDF and GitHub import with review step, evidence per generated bullet (`ad801bf`)
- Add privacy/terms pages, account export+deletion, consent banner (off), architecture/security/compliance docs (`261b040`)
- Add ATS checker and PDF editor (client-side), pause multi-version UI, same-tab SPA navigation (`d6d5ea3`)
- Premium fonts, 3D landing hero, dashboard motion, portfolio font picker, profile photo fix, theme migration (`b855e20`)
- Redesign UI with token-based palettes, mobile layout, sharing; fix stuck load (`688046a`)
- Harden security, data model, AI backend and repo hygiene (`10904f0`)
