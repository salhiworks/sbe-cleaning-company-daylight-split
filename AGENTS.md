# For AI coding agents — the Clearday starter

A static website for a cleaning company (homes and workplaces) on the Service
Business Engine (`@profitstudio/service-business-engine` 1.0.0 from npm, pinned: `service-business-engine.lock.json`). Vite 8 + React 19 +
TypeScript, plain CSS. The engine's own rules come first — read them in the
installed package:

```
node_modules/@profitstudio/service-business-engine/docs/AGENT-GUIDE.md   rules for agents (secrets, setup, exit codes)
node_modules/@profitstudio/service-business-engine/docs/VITE.md          build, pages, hosting
node_modules/@profitstudio/service-business-engine/docs/API.md           every function
```

## Rules

1. **Engine boundaries.** Use only the package's public entries
   (`virtual:service-business-engine`, `…/form`, `…/react`, `…/demo`,
   `…/vite`, `…/admin`, the root). Never import from `node_modules/…/dist/*`
   paths, never query a table, never put a secret anywhere in this folder.
   Never build a second dashboard: `/admin/` is the engine's.
2. **The form's rules are the engine's.** `src/quote/QuoteForm.tsx` lays out
   the controller's state as four folding cards; validation, request keys,
   retries, paused and changed forms stay in the controller.
3. **Never ask for access details.** No question, help text or field may ask
   for key-safe or door codes, alarm details, where a key is kept, or when a
   home or building will be empty (`tests/quote.spec.ts` checks the labels).
   "How often" is a preference for the quotation: no subscription, no
   scheduling, no payment, no dispatch.
4. **No hygiene or health guarantees.** Say what is cleaned, never what is
   promised about germs, allergies, illness or safety ("sanitised",
   "germ-free", "99.9 %" and the like are not used).
5. **Pages are written at build time.** `src/site/templates.tsx` renders the
   same components as the browser from **published** data; `main.tsx` takes
   the HTML over (hydration). Anything that renders differently on the server
   and in the browser breaks it — use `useMounted()` for browser-only parts.
6. **Content is bounded.** New owner-editable content goes into
   `src/site/content.ts` with a default and a stable id; never a page
   builder. Accent colours only from `ACCENTS` (contrast-checked).
7. **Honesty.** Clearday and its "spaces we look after" are demonstration
   content; the bundled photographs are real stock photographs (Pexels
   licence, PHOTOS.md), never presented as this business's work or clients.
   Never generate photographs with AI, never add a visible stock credit, never
   pair unrelated photos as a before and after, never invent reviews, ratings,
   certifications, years in business or guarantees. Demo data stays fictional
   (`.example`, drama-range numbers).
8. **Modes never stand in for each other.** No demo or preview fallback in a
   live build; the demo makes no network request (`tests/isolation.spec.ts`).
9. **Upgrading the engine** — README "Updating the engine"; always
   `npm run verify:engine` afterwards.
10. **The security check is the engine's and optional.** `src/quote/QuoteForm.tsx`
   uses `useTurnstile` + `<Turnstile>` (README, “A security check on the
   form”). Never load Cloudflare's script yourself; never put the Turnstile
   secret key in a `VITE_` variable (it goes in `.sbe/setup.env`). Off — no
   `VITE_TURNSTILE_SITE_KEY` — nothing renders and nothing loads.

## Checks before you finish

```bash
npm run verify:engine && npm run typecheck && npm run build:demo && npm test
```
