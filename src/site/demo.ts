// The demo: a complete fictional Clearday, run entirely in the browser by the
// engine's Demo Engine (`npm run dev:demo`, `npm run build:demo`). It makes
// no Supabase or Resend request and is never indexed. Everything here is
// invented: the business, its contact details (a reserved .example domain and
// an Ofcom drama-range Leeds number) and the requests. The "spaces we look
// after" are EXAMPLES of how Clearday presents a kind of space, illustrated
// with real stock photographs (Pexels, PHOTOS.md): they describe only what each
// photograph shows and what that kind of visit includes — no client, address,
// date, "before" state or result is claimed.
import type { DemoOptions } from '@profitstudio/service-business-engine/demo';
import { niche } from './niche';
import { PHOTOS, type PhotoId } from './photos.generated';

const base = typeof import.meta.env === 'object' && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/';
/** A bundled photo at its largest processed width (the website itself picks the right size). */
const photo = (id: PhotoId) => ({
  src: `${base}photos/${id}-${Math.max(...PHOTOS[id].widths)}.webp`,
  alt: PHOTOS[id].alt,
  width: PHOTOS[id].width,
  height: PHOTOS[id].height,
  role: 'detail' as const,
});

const EXAMPLE = 'An example of this kind of space, illustrated with stock photographs (credited in the starter) — not a client of this business.';

export const demo: DemoOptions = {
  niche,
  storageKey: 'clearday-demo',
  // The demo business's own words (the schema's defaults name no business or town).
  content: {
    'home.eyebrow': 'Home & workplace cleaning · Leeds',
    'home.intro': 'Regular and one-off cleaning for homes, offices and shared buildings across Leeds. Tell us about the space in two minutes; we reply with a clear, written quotation.',
    'about.intro': 'Clearday cleans homes, offices and shared buildings across north Leeds. Each place has a small team that gets to know it, and a written list that says what is done on every visit.',
    'areas.intro': 'Most of our work is in north Leeds and the city centre. If your area is not listed, ask anyway — we will tell you straight away whether we can help.',
    'footer.note': 'Home and workplace cleaning in Leeds.',
    'seo.description': 'Clearday cleans homes, offices and shared buildings in Leeds: regular and deep cleans, moving in or out, offices, communal areas and after building work.',
  },
  business: {
    name: 'Clearday',
    locale: 'en-GB',
    timezone: 'Europe/London',
    currency: 'GBP',
    units: 'metric',
    countryCode: 'GB',
    email: 'hello@clearday.example',
    phone: '0113 496 0352',
  },
  prices: {
    'regular-home-cleaning': { startingPriceMinor: 5500 },
    'deep-cleaning': { startingPriceMinor: 18000 },
    'move-in-move-out-cleaning': { startingPriceMinor: 22000 },
    'office-cleaning': { startingPriceMinor: null },
    'communal-area-cleaning': { startingPriceMinor: null },
    'after-builders-cleaning': { startingPriceMinor: null },
  },
  areas: [
    { name: 'Headingley', postcodePrefixes: ['LS6'] },
    { name: 'Meanwood', postcodePrefixes: ['LS6'] },
    { name: 'Chapel Allerton', postcodePrefixes: ['LS7'] },
    { name: 'Roundhay', postcodePrefixes: ['LS8'] },
    { name: 'Oakwood', postcodePrefixes: ['LS8'] },
    { name: 'Kirkstall', postcodePrefixes: ['LS5'] },
    { name: 'Horsforth', postcodePrefixes: ['LS18'] },
    { name: 'City centre', postcodePrefixes: ['LS1', 'LS2'] },
  ],
  projects: [
    {
      slug: 'studio-flat',
      title: 'A studio flat',
      summary: 'Example: a small open-plan home — kitchen, table and sleeping area in one bright room — on a fortnightly clean.',
      story: `${EXAMPLE}\n\nIn a studio everything shares one room, so a regular visit runs in one order: kitchen first (worktop, splashback, hob and sink), then the table and every reachable surface, then the floor last, vacuumed and mopped from the far wall to the door.\n\nThe photographs show a white studio with a wooden breakfast table and a compact kitchen with a tiled splashback.`,
      services: ['regular-home-cleaning'],
      featured: true,
      images: [photo('studio-flat'), photo('studio-kitchen')],
    },
    {
      slug: 'open-plan-office',
      title: 'An open-plan office',
      summary: 'Example: shared desks, a meeting area and a smaller team room, cleaned before the working day.',
      story: `${EXAMPLE}\n\nOffice visits follow a written specification agreed with the building's contact: desks and shared surfaces wiped where they are clear, bins emptied, kitchens and washrooms cleaned, carpets vacuumed. Desks covered in papers are left as they are.\n\nThe photographs show one office: a large room of white desks and blue chairs, and a narrower team room with a window onto trees.`,
      services: ['office-cleaning'],
      featured: true,
      images: [photo('office-open'), photo('office-room')],
    },
    {
      slug: 'shared-stairwell',
      title: 'A shared stairwell',
      summary: 'Example: terrazzo stairs, landings and handrails in a building with several flats.',
      story: `${EXAMPLE}\n\nCommunal areas are cleaned on the same checklist every visit: handrails wiped, stairs and landings swept and mopped from the top floor down, entrance glass cleaned inside, and anything that needs a repair noted for the managing agent.\n\nThe photograph shows a white stairwell with speckled terrazzo steps and black handrails.`,
      services: ['communal-area-cleaning'],
      featured: true,
      images: [photo('stairwell')],
    },
    {
      slug: 'galley-kitchen',
      title: 'A galley kitchen',
      summary: 'Example: a narrow kitchen with wooden worktops — the room a deep clean spends most time in.',
      story: `${EXAMPLE}\n\nA deep clean of a kitchen goes beyond the worktops: cupboard fronts and handles, the splashback and tiles, the cooker hood, the outside of every appliance, and the inside of the oven or fridge if you ask for it.\n\nThe photograph shows a bright galley kitchen with wooden worktops, a white cooker and a window seat with blue cushions.`,
      services: ['deep-cleaning'],
      images: [photo('galley-kitchen')],
    },
    {
      slug: 'tiled-bathroom',
      title: 'A tiled bathroom',
      summary: 'Example: white wall tiles, a bath with a shower and a marble-effect floor.',
      story: `${EXAMPLE}\n\nBathrooms take the longest on most visits. Limescale is lifted from taps, tiles and the shower head, the bath and basin are cleaned, the toilet inside and out, and the floor is mopped last.\n\nThe photograph shows a bathroom with large white tiles, a bath with a floral shower curtain and a white basin.`,
      services: ['deep-cleaning', 'regular-home-cleaning'],
      images: [photo('tiled-bathroom')],
    },
    {
      slug: 'empty-room',
      title: 'An empty room between tenants',
      summary: 'Example: an unfurnished room with a dark wood floor and a glass door onto a garden.',
      story: `${EXAMPLE}\n\nAn empty room shows everything, so a move-in or move-out clean works from the top down: light fittings and the top of the door frame, walls spot-cleaned, sockets and switches, skirting, radiators, windows and glass inside, and the floor last.\n\nThe photograph shows an empty room with white walls, a dark wood floor and a tall glass door.`,
      services: ['move-in-move-out-cleaning'],
      images: [photo('empty-room')],
    },
    {
      slug: 'white-bedroom',
      title: 'A white bedroom',
      summary: 'Example: a small, light bedroom with a tall wardrobe and plants on the windowsill.',
      story: `${EXAMPLE}\n\nBedrooms are quick on a regular visit: surfaces dusted, mirrors cleaned, the bed changed if fresh linen is left out, and the floor vacuumed, including under the bed where it can be reached.\n\nThe photograph shows a white bedroom with a made bed, a wardrobe and a window.`,
      services: ['regular-home-cleaning'],
      images: [photo('white-bedroom')],
    },
  ],
  leads: [
    { name: 'Amara Holloway', service: 'regular-home-cleaning', ageHours: 2, status: 'new', area: 'Headingley', seen: false, note: 'Two-bedroom terrace, every two weeks.' },
    { name: 'Callum Ridgeway', service: 'deep-cleaning', ageHours: 26, status: 'contacted', area: 'Roundhay' },
    { name: 'Northgate Design Studio', service: 'office-cleaning', ageHours: 70, status: 'quote_sent', estimatedValueMinor: 64000, area: 'City centre' },
    { name: 'Moorfield Court Residents', service: 'communal-area-cleaning', ageHours: 150, status: 'won', estimatedValueMinor: 38000, area: 'Chapel Allerton' },
  ],
  owner: { email: 'owner@clearday.example', password: 'clearday-demo' },
};

export default demo;
