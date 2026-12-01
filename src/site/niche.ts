// Clearday's services and the questions the request form asks for each.
// `service-business-engine setup` installs them in a new Supabase project;
// after that the owner changes them in the dashboard (Services, Request form)
// and this file is only used for the development preview and the demo.
// Option ids and question keys are permanent: change a label freely, never
// reuse an id for a different meaning.
//
// What the form never asks (DESIGN.md, "The business"): key-safe or door
// codes, alarm details, where a key is kept, or when a home will be empty.
// Access is arranged in person once the visitor has accepted a quotation.
// "How often" is a preference to plan a quotation around — there is no
// subscription, no booking and no payment here.
import { defineServiceNiche } from '@profitstudio/service-business-engine';

const options = (...pairs: Array<[string, string]>) => pairs.map(([id, label]) => ({ id, label }));

export const niche = defineServiceNiche({
  id: 'cleaning',
  label: 'Cleaning Company',
  contact: { mode: 'email_or_phone', preferred: ['email', 'phone', 'text'] },
  location: { area: 'required', postcode: 'optional', address: 'hidden' },
  description: 'optional',
  questions: {
    home_type: {
      kind: 'select',
      label: 'What kind of home?',
      required: true,
      options: options(['flat', 'Flat or apartment'], ['terraced', 'Terraced house'], ['semi', 'Semi-detached house'], ['detached', 'Detached house'], ['other', 'Something else']),
    },
    bedrooms: { kind: 'number', label: 'Bedrooms', help: 'Use 0 for a studio.', unit: 'count', integer: true, min: 0, max: 12, required: true },
    bathrooms: { kind: 'number', label: 'Bathrooms and shower rooms', unit: 'count', integer: true, min: 1, max: 10, required: true },
    home_frequency: {
      kind: 'select',
      label: 'How often would you like a clean?',
      required: true,
      help: 'A preference for the quotation — not a subscription or a booking.',
      options: options(['weekly', 'Every week'], ['fortnightly', 'Every two weeks'], ['four-weekly', 'Every four weeks'], ['once', 'Just once'], ['unsure', 'Not sure yet']),
    },
    supplies: {
      kind: 'select',
      label: 'Cleaning products and equipment',
      options: options(['ours', 'Please bring yours'], ['theirs', 'I would rather you used mine'], ['either', 'No preference']),
    },
    pets: { kind: 'yesNo', label: 'Any pets at home?', help: 'So we can bring the right vacuum and plan around them.' },
    extras: {
      kind: 'multiSelect',
      label: 'Anything extra?',
      options: options(['oven', 'Inside the oven'], ['fridge', 'Inside the fridge'], ['cupboards', 'Inside kitchen cupboards'], ['windows', 'Windows, inside'], ['skirting', 'Skirting boards and doors'], ['balcony', 'Balcony or patio']),
    },
    furnished: {
      kind: 'select',
      label: 'Will the furniture still be in?',
      required: true,
      options: options(['unfurnished', 'No — unfurnished'], ['part', 'Partly furnished'], ['furnished', 'Yes — furnished']),
    },
    move_reason: {
      kind: 'select',
      label: 'Is the clean for…',
      options: options(['moving-out', 'Moving out (end of tenancy or sale)'], ['moving-in', 'Moving in'], ['between', 'Between tenants (for a landlord)']),
    },
    company_name: { kind: 'text', label: 'Business name', maxLength: 120 },
    premises_type: {
      kind: 'select',
      label: 'What kind of premises?',
      required: true,
      options: options(['office', 'Office'], ['studio', 'Studio or workshop'], ['shop', 'Shop or showroom'], ['other', 'Something else']),
    },
    floor_area: {
      kind: 'number',
      label: 'Roughly how large is it?',
      help: 'A rough figure is fine — we confirm it when we visit.',
      unit: 'area',
      min: 5,
      max: 100000,
    },
    washrooms: { kind: 'number', label: 'Toilets or washrooms', unit: 'count', integer: true, min: 0, max: 60 },
    work_frequency: {
      kind: 'select',
      label: 'How often would you like a clean?',
      required: true,
      help: 'A preference for the quotation — not a contract or a booking.',
      options: options(['daily', 'Every working day'], ['few-weekly', 'Two or three times a week'], ['weekly', 'Once a week'], ['fortnightly', 'Every two weeks'], ['once', 'Just once'], ['unsure', 'Not sure yet']),
    },
    out_of_hours: { kind: 'yesNo', label: 'Should we clean outside your working hours?' },
    building_type: {
      kind: 'select',
      label: 'What kind of building?',
      required: true,
      options: options(['flats', 'A block of flats'], ['converted', 'A converted house with flats'], ['offices', 'Shared offices'], ['other', 'Something else']),
    },
    floors: { kind: 'number', label: 'How many floors share the stairs?', unit: 'count', integer: true, min: 1, max: 40, required: true },
    communal_areas: {
      kind: 'multiSelect',
      label: 'Which shared areas?',
      required: true,
      options: options(['entrance', 'Entrance hall'], ['stairs', 'Stairs and landings'], ['lift', 'Lift'], ['bins', 'Bin store'], ['glass', 'Entrance glass, inside']),
    },
    property_kind: {
      kind: 'select',
      label: 'Is it a home or a workplace?',
      required: true,
      options: options(['home', 'A home'], ['workplace', 'A workplace']),
    },
    rooms: {
      kind: 'select',
      label: 'How much of it was worked on?',
      required: true,
      options: options(['one', 'One room'], ['few', 'Two to four rooms'], ['most', 'Most of the property'], ['new', 'A new build or full refurbishment']),
    },
    builders_left: {
      kind: 'multiSelect',
      label: 'What was left behind?',
      options: options(['dust', 'Fine dust from sanding or plastering'], ['paint', 'Paint or plaster spots on glass and floors'], ['stickers', 'Labels and protective film'], ['kitchen-bath', 'A new kitchen or bathroom to clean']),
    },
  },
  services: [
    {
      slug: 'regular-home-cleaning',
      name: 'Regular home cleaning',
      summary: 'The same cleaner, the same list, every week or two — kitchen, bathrooms, floors and dusting.',
      description:
        'A steady clean that keeps a home in good order. The same small team comes each time and works through an agreed list, so you know what has been done without checking.\n\n- Kitchen worktops, hob, sink and outside of appliances\n- Bathrooms: bath, shower, basin, toilet and mirrors\n- Dusting of reachable surfaces and skirting\n- Vacuuming and mopping of every floor\n- Beds changed if fresh linen is left out',
      priceNote: 'Quoted for your home',
      questions: ['home_type', 'bedrooms', 'bathrooms', 'home_frequency', 'supplies', 'pets'],
    },
    {
      slug: 'deep-cleaning',
      name: 'Deep cleaning',
      summary: 'A top-to-bottom clean for a home that needs more than the weekly round.',
      description:
        'For spring, after a long winter, before a family visit, or to start regular cleaning from a clean slate. It takes longer than a regular visit because it reaches the places a regular clean does not.\n\n- Everything in a regular clean\n- Limescale on taps, tiles and shower screens\n- Kitchen cupboard fronts, handles and splashbacks\n- Light switches, door frames and skirting boards\n- Behind and under movable furniture',
      priceNote: 'Quoted for your home',
      questions: ['home_type', 'bedrooms', 'bathrooms', 'extras', 'pets'],
    },
    {
      slug: 'move-in-move-out-cleaning',
      name: 'Moving in or out',
      summary: 'An empty or nearly empty home cleaned for its next chapter — for tenants, owners and landlords.',
      description:
        'A thorough clean of a home between occupants, room by room, with the kitchen and bathrooms taking most of the time. Tell us about any inventory or checklist you have been given and we work to it.\n\n- Inside cupboards, wardrobes and drawers\n- Inside the oven, fridge and freezer\n- Bathrooms descaled\n- Windows cleaned inside, sills and frames wiped\n- Floors vacuumed and mopped last',
      priceNote: 'Quoted for your home',
      questions: ['home_type', 'bedrooms', 'bathrooms', 'furnished', 'move_reason', 'extras'],
    },
    {
      slug: 'office-cleaning',
      name: 'Office cleaning',
      summary: 'Desks, kitchens, washrooms and floors, at times that suit your working day.',
      description:
        'Workplaces kept clean around the people who use them: before you open, after you close, or during the day where that works better. One agreed specification, the same team, and a named contact for any change.\n\n- Desks and shared surfaces wiped\n- Kitchens and break areas\n- Toilets and washrooms\n- Bins emptied and floors vacuumed or mopped\n- Meeting rooms reset',
      priceNote: 'Quoted after a visit',
      questions: ['company_name', 'premises_type', 'floor_area', 'washrooms', 'work_frequency', 'out_of_hours'],
    },
    {
      slug: 'communal-area-cleaning',
      name: 'Communal areas',
      summary: 'Shared entrances, stairs and landings in blocks of flats and shared buildings.',
      description:
        'For residents’ associations, managing agents and landlords: the parts of a building everyone uses and nobody owns. A regular visit with the same checklist each time.\n\n- Entrance halls and door glass, inside\n- Stairs, landings and handrails\n- Lifts\n- Bin stores swept\n- Notice of anything that needs repair',
      priceNote: 'Quoted after a visit',
      questions: ['building_type', 'floors', 'communal_areas', 'work_frequency'],
    },
    {
      slug: 'after-builders-cleaning',
      name: 'After building work',
      summary: 'Dust, paint spots and labels cleared once the builders have gone.',
      description:
        'Building work leaves fine dust on every surface, including the ones nobody touched. We clean from the top down, in more than one pass, so the dust does not simply settle again.\n\n- Dust removed from walls, ledges, frames and inside cupboards\n- Paint and plaster spots lifted from glass and hard floors\n- Labels and protective film removed\n- New kitchens and bathrooms cleaned ready to use',
      priceNote: 'Quoted after a visit',
      questions: ['property_kind', 'rooms', 'builders_left', 'floor_area'],
    },
  ],
});

export default niche;
