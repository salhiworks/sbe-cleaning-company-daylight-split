# Clearday — design

**Subject.** A cleaning company that works in two worlds: people's homes
(regular, deep, moving in or out) and other people's workplaces (offices,
shared stairwells, after building work). **Reader.** A householder, a landlord
or an office or building manager deciding whom to ask for a quotation.
**The page's job.** Make it obvious, in one glance, that this company does
*their* kind of space — then make asking for a quote take two minutes and feel
safe.

## The business

What a cleaning company sells, and how a customer asks for it (written down
before any design, docs/PRODUCTION-WORKFLOW.md step 1):

- **Two markets, two vocabularies.** Homes buy a *visit* (a regular clean, a
  deep clean, an end-of-tenancy clean); workplaces buy a *specification*
  (what is cleaned, how often, at what hours, with a named contact). The site
  separates them from the first screen and in the form.
- **The services here** (`src/site/niche.ts`, stable slugs):
  `regular-home-cleaning`, `deep-cleaning`, `move-in-move-out-cleaning`
  (homes); `office-cleaning`, `communal-area-cleaning` (workplaces and shared
  buildings); `after-builders-cleaning` (either).
- **What a cleaner needs to quote**, and no more: home or workplace and the
  kind of clean (the service); the size of the space — bedrooms and bathrooms
  for a home, floor area and washrooms for premises, floors and shared areas
  for a block, how much was worked on after building work; whether the home
  is furnished (moving in or out); how often (as a **preference** — weekly,
  fortnightly, every four weeks, once, not sure; for workplaces daily to
  monthly); products (theirs or yours), pets, extras (inside the oven, the
  fridge, cupboards, windows); for premises whether to clean outside working
  hours; the area and postcode; how to reply.
- **What a customer is never asked**: key-safe or door codes, alarm details,
  where a key is kept, when the home will be empty, card or bank details.
  Access is arranged in person once a quotation is accepted. The form says so
  in the "Where" card, the request page's side panel and the FAQ, and a test
  checks every question's label.
- **What a quote is and is not.** A request asks for a quotation; it is not a
  booking, not a binding quotation, not a subscription. Nothing is scheduled,
  charged or dispatched by the website. The receipt says what happens next.
- **No hygiene or health guarantees.** The copy says what is cleaned ("taps
  descaled", "floors mopped") — never "sanitised", "germ-free", "allergy-safe"
  or percentages. Stock photographs of people in protective suits were
  rejected for the same reason (they imply disinfection).
- **No invented trust**: no reviews, ratings, "fully insured", certifications,
  years in business or satisfaction guarantees. The demo business is
  fictional and says so.

## The idea: two doors

The top of the home page is split into two doors — **For your home** and
**For your workplace** — each a bright photograph with a white card listing
its services. Every service in a door is a one-tap start: it opens the request
form with that service already chosen, so the visitor lands on the second card
("The space"). The doors widen slightly under the pointer (not under
`prefers-reduced-motion`). Everything else follows the split: service cards
carry a small *Home* / *Workplace* / *Home or workplace* tag, the services page
is two sections, the "spaces" can be filtered by homes or workplaces, and the
form groups its first question the same way.

Two compositions were explored (in the collection repository:
`concepts/cleaning-company-daylight-split/`): **A — Daylight split** (chosen)
and **B — The checklist** (a ruled, notebook-like checklist with ticks as the
signature). B was rejected: checklists are the stock idiom of cleaning
templates, it read as budget and residential-only, and its tick animation was
decoration rather than information. A keeps one honest checklist ("What a
regular visit covers") as a supporting section, not as the identity.

## The request form: folding cards

Four short cards — **The clean, The space, Where, Your details**. Only one is
open; an answered card folds to a one-line summary with a *Change* button
(`Flat or apartment · Bedrooms: 1 · Bathrooms…: 1 · Every two weeks`), so the
last screen *is* the review: four lines above **Ready to send**. Choices are
large tiles and pills (44–60 px targets), whole numbers have − / + counters,
errors are listed and linked at the top of the card and the first one is
focused, and focus moves to each card's heading as it opens. Changing an
answered card returns straight to the review. The receipt is a separate,
honest card: in the demo "Recorded in this demo — not sent to anyone", a
`DEMO…` reference, and "Nothing is booked unless you accept the quotation".

## Tokens

| Token | Value | Use |
|---|---|---|
| Paper | `#fbfdfd` | the page |
| White | `#ffffff` | cards, the header bar |
| Mist | `#eef5f6` | quiet panels, the footer |
| Sky | `#dcecef` | image placeholders, counter hover |
| Line | `#d5e4e8` | hairlines and card borders (decorative) |
| Ink | `#0e2a30` | text — 14.77:1 on paper, 13.66:1 on mist, 11.65:1 on lemon |
| Ink soft | `#46616a` | secondary text — 6.47:1 on paper, 5.99:1 on mist, 5.10:1 on lemon |
| Lemon | `#f4e47a` | the highlight under headline words, step numbers, the closing band — only ever under ink |
| Lemon soft | `#fbf4c4` | notes ("Example — stock photographs…", "A quote, not a booking") |
| Accent (default Harbour) | `#0a6b78` | buttons (white text 6.20:1), links (6.07:1 on paper, 5.10:1 on sky), chosen answers |
| Error | `#b3261e` | form errors — 6.40:1 on paper |

The owner picks the accent from six approved colours (`src/site/palette.ts`):
Harbour 6.20, Cobalt 8.21, Fern 6.44, Plum 7.67, Slate 9.30, Terracotta 6.19
(white text on each; each ≥ 5.10:1 as text on sky, the lightest tint used). A
chosen answer's background is a 90 % tint of the accent with ink text.

## Type

- **Lexend** (variable, 600, tight tracking) — headings, the wordmark, card
  titles. Designed for reading ease, open counters: clarity without coldness.
- **Figtree** (variable, 400–700) — text, buttons, labels.
- Scale (fluid): 14 · 17 · 18–21 · 21–26 · 26–36 · 32–52 · 38–82 px.

### Fallback fonts (metric-matched)

Both families load with `font-display: swap`. Until they arrive, the page uses
local Arial scaled to each web font's **measured** width, per weight band, so a
late font never re-wraps the headline or moves the buttons (the Phase 07B
lesson). Measured in Chromium with `canvas.measureText` on a 130-character
sample against the shipped woff2 files (Arial regular below weight 550, Arial
Bold from 550):

| Family | 100–449 | 450–549 | 550–624 | 625–900 |
|---|---|---|---|---|
| Lexend | 108.6 % | 110.8 % | 105.8 % | 107.1 % |
| Figtree | 100.4 % | 101.1 % | 95.6 % | 96.3 % |

`tests/pages.spec.ts` blocks the fonts and compares the hero (headline height
and button position) with and without them at 1440, 390 and 320 px.

## Layout rules

- Container 1360 px, gutters 16–44 px, sections 56–96 px apart.
- Generous radii (20–30 px on large cards, pills for buttons and answers);
  soft two-layer shadows only on lifted things (the header bar, door cards,
  the open form card).
- Photographs keep fixed frames (4:3 doors, 3:2 service cards, 4:3 spaces) and
  carry their width and height, so nothing shifts while they load.
- Grids collapse to one column on phones; nothing scrolls sideways at 320 px.
- Interactive targets are at least 44 px high (tested).

## Motion

Little, and only where it explains something: a door widens toward the
pointer, cards lift, arrows nudge, the FAQ plus turns. All of it stops under
`prefers-reduced-motion` (transitions 0 s, doors stay equal; tested).

## Accessibility decisions

- One `h1` per page; headings in order; landmarks; a skip link.
- Each door is an `article` named by its title; its services are a list of
  links whose text says what they do ("Quote for office cleaning").
- The form: native radios and checkboxes inside large labels (visible focus
  ring on the label), fieldsets with legends, errors linked to their fields,
  a polite live region for the engine's announcements, focus moved to each
  card's heading.
- The before-and-after comparison (owners' genuine pairs only) is a native
  range input with a spoken value.
- Visible focus everywhere (3 px ink; accent on inputs). Input borders and the
  radio/checkbox marks are `#6f8b93` (3.63:1 on white — WCAG 1.4.11).
