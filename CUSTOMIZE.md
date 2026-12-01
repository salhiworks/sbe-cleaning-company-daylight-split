# Making Clearday yours

Most of the website is the owner's to change in the dashboard, without code.
A few things are code on purpose: the layout, the services' questions, which
service sits behind which door, the colours a design can carry, the bundled
photographs.

## In the dashboard (`/admin/`)

**Settings** — the business's name (it is the wordmark, the page titles and
the footer), phone, email, address, messaging link, the website's address,
**Region and currency** (language, time zone, currency — prices show only
once a currency is chosen), **Service areas** (name + postcode beginnings),
taking online requests on or off, the urgent notice, **Email** (the sender
of request emails). The default words of the website name no business and no
town: read every section of **Website** anyway and make it yours.

**Services** — names, summaries, descriptions, starting price and price note,
a photo per service, which services are offered, and the request form's
questions. In a description, lines that start with `- ` become the
**Included** checklist on the service page; blank lines separate paragraphs.
Keep the form short, and never add a question about access codes, alarms,
keys or when a property is empty.

**Projects** — shown on the website as **Spaces we look after**: title, area
(a neighbourhood, never a street address), month, services, summary, story
and photos. Give a pair of photos the roles **Before** and **After** with the
same pair number and the page shows a before-and-after comparison — only for
a genuine pair of the same place. Only published projects are public.

**Website** — the words and pictures of `src/site/content.ts`:

| Section | What it controls |
|---|---|
| Brand | logo (optional; otherwise the name with the sun mark), accent colour (Harbour, Cobalt, Fern, Plum, Slate, Terracotta — every one keeps text readable), the short descriptor under the name |
| Home page — top | the line above the headline, the headline (put words between `~tildes~` for the lemon highlight), the introduction, the main button |
| Home or workplace (the two doors) | each door's title, line and photo (4:3 landscape). Each door lists its services automatically; each service in it starts a quote with that service already chosen |
| Home page — sections | "What a regular visit covers" (up to four rooms, one task per line), the services and spaces introductions, the three steps "From question to quotation", the closing call to action |
| About page | title, introduction, text, photo, up to four principles |
| Service areas page | title, introduction (the list itself is in Settings) |
| Contact page | introduction, when you answer (optional) |
| Questions and answers | up to eight, shown on the home, Contact and Get a quote pages |
| Privacy page | the text. **Check it against how you really handle requests before publishing** |
| Footer | short line, legal line (company number…), Instagram, "Owner sign-in" link on or off |
| Search engines | the home page's description |

Save draft → Preview → Publish (confirm). Published words show at once; the
pages search engines read change at the next build (README, "Publishing").

## Selling outside the UK

The demo business is in Leeds, so the samples are British: English as
written in the UK, pounds, the London time zone, metres and postcodes. A
business elsewhere changes these in the dashboard, without code:

- **Settings → Region and currency.** *Language and region* (a code such as
  `en-US`, `en-IE`, `fr-FR`) sets how dates and amounts are written and
  the language every page declares (`<html lang>`, written into the pages at
  the next build). *Currency* — choose it before entering prices: it cannot
  change once amounts are recorded. *Time zone* — request times and the dates
  visitors may choose follow it (a new installation starts on UTC).
  *Measurements* — metric or imperial.
- **Number questions are in the business's unit.** An area question such as
  “Roughly how large is it?” (offices) asks in the unit *Measurements* names (m² or sq ft); answers are
  stored as typed, never converted — so choose it before requests arrive.
- **Phone numbers.** Write the public phone (Settings → Contact methods) the
  way your customers dial it. The call link keeps only the digits and a
  leading `+`, so the international form (`+33 1 23 45 67 89`) works from
  anywhere. Visitors may type any number of 6–15 digits, with spaces,
  brackets, dots, dashes and a leading `+`.
- **Words that are code.** The form's own labels (“Postcode”, “Your name”…)
  and the page furniture are English in
  `src/quote/QuoteForm.tsx` and `src/components`; change them there for
  another language or for “ZIP code”. Everything the owner writes is in the
  dashboard.

## In the code

| To change | Edit | Then |
|---|---|---|
| The services and their questions for a **new** installation | `src/site/niche.ts` | `setup` installs them in a new project. On a running website, change them in the dashboard instead — never reuse an option id for a different meaning |
| Which door a service belongs to (home, workplace, both) | `src/site/model.ts` → `SERVICE_DOORS` (by slug) | A service with another slug appears under "Also" until it is listed here |
| The defaults of the dashboard's fields, or add a field | `src/site/content.ts` (+ the component that shows it) | Keep field ids: they are the stored keys |
| The accent colours the owner may choose | `src/site/palette.ts` → `ACCENTS` | Each must keep 4.5:1 with white text on it and as text on white, mist (`#eef5f6`) and sky (`#dcecef`) — check before adding one |
| Colours, type, spacing | `src/styles/index.css` (tokens at the top) | If you change a font, measure its fallback again (DESIGN.md, "Fallback fonts") |
| The bundled service photos | `src/components/Blocks.tsx` → `SERVICE_PHOTOS` | Only until the owner uploads a photo per service |
| The demo | `src/site/demo.ts` | Fictional data only: `.example` addresses, drama-range phone numbers |
| The address and indexing | `.env` → `SITE_URL`, `SITE_INDEXING=off` | — |

### Replacing the bundled photographs

The bundled photographs are real stock photographs under the Pexels licence
(PHOTOS.md; credits in ASSETS.md) — illustration, never your business's work.
They fill the two doors, the service pages and the About page until the owner
uploads photos in the dashboard — the dashboard's photos always win. The demo
spaces never appear on a live website (they live only in `src/site/demo.ts`).

To change the bundled set itself: put your masters (at least 2000 px wide)
in a folder **outside** the repository, edit `photos.json` (id, master file,
widths, crop, retouch, alternative text), then in this folder:

```bash
npm install --no-save sharp@0.34.5          # once: the image tool (not part of the website)
node scripts/process-photos.mjs --masters <folder>
```

It writes AVIF and WebP to `public/photos/` and the registry
`src/site/photos.generated.ts`. Update PHOTOS.md and ASSETS.md with where each
photo came from and its licence. Never hotlink; never use a photo whose
licence you cannot state.

### What to leave alone

- The request form's rules (validation, request keys, retries, a changed
  form, a paused business) belong to the engine's form controller. Change the
  layout in `src/quote/QuoteForm.tsx`, never the rules.
- `src/site/templates.tsx` renders the same components the browser does; the
  data it embeds is public data only. Never pass it anything private.
- The dashboard is the engine's (`/admin/`). Do not build another one.
