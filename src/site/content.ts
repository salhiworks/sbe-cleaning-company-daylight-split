// The words, photos and choices the owner edits in the dashboard
// (/admin/ → Website). Every field has a default, so the website is complete
// before anything is edited — and every default is true of any cleaning
// company: no business name, no town, no claim (the demo's Clearday-and-Leeds
// words are in demo.ts). No default promises a result about hygiene or health:
// a cleaning company can say what it cleans, not what it guarantees.
// Bounded on purpose: the owner changes content, never the layout. Field ids
// are permanent — rename a label, never an id. See CUSTOMIZE.md.
import { defineSiteContent } from '@profitstudio/service-business-engine';
import { ACCENTS, DEFAULT_ACCENT } from './palette';

export const siteContent = defineSiteContent({
  sections: [
    {
      id: 'brand',
      label: 'Brand',
      description: 'Your logo and the accent colour of buttons and links. The business name, phone and email are in Settings.',
      fields: [
        { id: 'brand.logo', type: 'image', label: 'Logo', default: null, aspect: 'wide, transparent background', help: 'Optional. A wide PNG or WebP on a transparent background, at least 400 px wide. Without one, the business name is set as the wordmark.' },
        { id: 'brand.accent', type: 'color', label: 'Accent colour', default: DEFAULT_ACCENT, options: [...ACCENTS], help: 'Buttons, links and chosen answers. Every choice keeps text readable.' },
        { id: 'brand.descriptor', type: 'text', label: 'What you do, in a few words', default: 'Home & workplace cleaning', maxLength: 40, required: true, help: 'Shown under your name in the header.' },
      ],
    },
    {
      id: 'home',
      label: 'Home page — top',
      fields: [
        { id: 'home.eyebrow', type: 'text', label: 'Line above the headline', default: 'Cleaning for homes and workplaces', maxLength: 60, help: 'For example your trade and your town.' },
        { id: 'home.headline', type: 'text', label: 'Headline', default: 'Come back to a ~clean, bright~ place.', maxLength: 70, required: true, help: 'Put a few words between ~tildes~ to underline them in the highlight colour.' },
        { id: 'home.intro', type: 'longText', label: 'Introduction', default: 'Regular and one-off cleaning for homes, offices and shared buildings. Tell us about the space in two minutes; we reply with a clear, written quotation.', maxLength: 300 },
        { id: 'home.primaryCta', type: 'text', label: 'Main button', default: 'Get a quote', maxLength: 30, required: true, help: 'Opens the request form.' },
      ],
    },
    {
      id: 'threshold',
      label: 'Home or workplace (the two doors)',
      description: 'The two panels at the top of the home page. Each one shows a photo, a line and its services; a visitor picks one and starts a quote with that service already chosen. Which service sits behind which door is set in the code (CUSTOMIZE.md).',
      fields: [
        { id: 'threshold.homeLabel', type: 'text', label: 'Home panel: title', default: 'For your home', maxLength: 30, required: true },
        { id: 'threshold.homeLine', type: 'text', label: 'Home panel: line', default: 'Weekly, fortnightly or just once — the same careful clean.', maxLength: 90 },
        { id: 'threshold.homeImage', type: 'image', label: 'Home panel: photo', default: null, aspect: '4:3', help: 'Landscape, at least 1440 px wide: a bright room. Without one, the bundled demonstration photograph is shown.' },
        { id: 'threshold.workLabel', type: 'text', label: 'Workplace panel: title', default: 'For your workplace', maxLength: 30, required: true },
        { id: 'threshold.workLine', type: 'text', label: 'Workplace panel: line', default: 'Offices and shared buildings, cleaned around your hours.', maxLength: 90 },
        { id: 'threshold.workImage', type: 'image', label: 'Workplace panel: photo', default: null, aspect: '4:3', help: 'Landscape, at least 1440 px wide. Without one, the bundled demonstration photograph is shown.' },
      ],
    },
    {
      id: 'homeSections',
      label: 'Home page — sections',
      fields: [
        { id: 'covers.title', type: 'text', label: 'What a visit covers: title', default: 'What a regular visit covers', maxLength: 60 },
        {
          id: 'covers.items',
          type: 'list',
          label: 'What a visit covers: rooms',
          itemLabel: 'Room',
          maxItems: 4,
          fields: [
            { id: 'room', type: 'text', label: 'Room', default: '', maxLength: 30, required: true },
            { id: 'tasks', type: 'longText', label: 'What is done (one per line)', default: '', maxLength: 300 },
          ],
          default: [
            { room: 'Kitchen', tasks: 'Worktops and splashback wiped\nHob, sink and taps cleaned\nOutside of appliances\nFloor vacuumed and mopped' },
            { room: 'Bathrooms', tasks: 'Bath, shower and basin\nToilet, inside and out\nMirrors and taps polished\nFloor mopped' },
            { room: 'Living areas', tasks: 'Reachable surfaces dusted\nSkirting and sills wiped\nCushions straightened\nFloors vacuumed' },
            { room: 'Bedrooms', tasks: 'Surfaces dusted\nBeds changed if linen is left out\nMirrors cleaned\nFloors vacuumed' },
          ],
        },
        { id: 'home.servicesTitle', type: 'text', label: 'Services: title', default: 'How we can help', maxLength: 60 },
        { id: 'home.servicesIntro', type: 'longText', label: 'Services: introduction', default: 'Regular and one-off cleaning for homes, and cleaning for workplaces and shared buildings. Every quotation is written for the space in front of us.', maxLength: 300 },
        { id: 'home.workTitle', type: 'text', label: 'Examples: title', default: 'Spaces we look after', maxLength: 60 },
        { id: 'home.workIntro', type: 'longText', label: 'Examples: introduction', default: 'Kitchens, bathrooms, offices and stairwells — and what a visit to each involves.', maxLength: 300 },
        { id: 'process.title', type: 'text', label: 'How a quote works: title', default: 'From question to quotation', maxLength: 60 },
        {
          id: 'process.steps',
          type: 'list',
          label: 'How a quote works: steps',
          itemLabel: 'Step',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Step', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Explanation', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'Tell us about the space', body: 'Home or workplace, the kind of clean, roughly how big, and how often you would like it. About two minutes.' },
            { title: 'We reply with questions or a visit', body: 'For most homes a few answers are enough; for workplaces and larger jobs we usually come and look first.' },
            { title: 'You get a written quotation', body: 'What is cleaned, how long it takes and the price — to read in your own time. You decide; nothing is booked until you agree.' },
          ],
        },
        { id: 'home.closingTitle', type: 'text', label: 'Closing: title', default: 'Tell us about your space.', maxLength: 60 },
        { id: 'home.closingBody', type: 'longText', label: 'Closing: text', default: 'Asking for a quote is free and commits you to nothing. It is not a booking.', maxLength: 300 },
      ],
    },
    {
      id: 'about',
      label: 'About page',
      fields: [
        { id: 'about.title', type: 'text', label: 'Title', default: 'Small teams, the same faces, a clear list.', maxLength: 80, required: true },
        { id: 'about.intro', type: 'longText', label: 'Introduction', default: 'We clean homes, offices and shared buildings. Each place has a small team that gets to know it, and a written list that says what is done on every visit.', maxLength: 400 },
        { id: 'about.body', type: 'longText', label: 'Text', default: 'A good clean is mostly consistency: the same people, the same order of work, and nothing left to memory. We agree that list with you before the first visit and keep to it.\n\nWe would rather explain plainly what a clean includes — and what it does not — than promise more than we can see. If something needs a specialist, we say so.', maxLength: 2000 },
        { id: 'about.image', type: 'image', label: 'Photo', default: null, aspect: '3:2', help: 'Without one, the bundled demonstration photograph is shown.' },
        {
          id: 'about.principles',
          type: 'list',
          label: 'How we work',
          itemLabel: 'Principle',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 50, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'One written list', body: 'Agreed before the first visit, room by room, so you can see what each visit includes.' },
            { title: 'Familiar faces', body: 'The same small team where we can, so the people in your home or office know it.' },
            { title: 'Plain answers', body: 'A clear quotation, a named contact and a straight reply if something is outside what we do.' },
          ],
        },
      ],
    },
    {
      id: 'areas',
      label: 'Service areas page',
      description: 'The list of areas itself is in Settings → Service areas.',
      fields: [
        { id: 'areas.title', type: 'text', label: 'Title', default: 'Where we clean', maxLength: 60, required: true },
        { id: 'areas.intro', type: 'longText', label: 'Introduction', default: 'If your area is not listed, ask anyway — we will tell you straight away whether we can help.', maxLength: 400 },
      ],
    },
    {
      id: 'contact',
      label: 'Contact page',
      description: 'Your phone number, email and address are in Settings → Business details.',
      fields: [
        { id: 'contact.intro', type: 'longText', label: 'Introduction', default: 'The quickest way to a quotation is the request form. For anything else, call or email — a person reads every message.', maxLength: 300 },
        { id: 'contact.hours', type: 'text', label: 'When you answer', default: '', maxLength: 80, help: 'Optional, e.g. “Monday to Friday, 8 am to 6 pm”. Leave empty to hide it.' },
      ],
    },
    {
      id: 'faq',
      label: 'Questions and answers',
      fields: [
        { id: 'faq.title', type: 'text', label: 'Title', default: 'Good to know', maxLength: 60 },
        {
          id: 'faq.items',
          type: 'list',
          label: 'Questions',
          itemLabel: 'Question',
          maxItems: 8,
          fields: [
            { id: 'question', type: 'text', label: 'Question', default: '', maxLength: 120, required: true },
            { id: 'answer', type: 'longText', label: 'Answer', default: '', maxLength: 600 },
          ],
          default: [
            { question: 'Is asking for a quote the same as booking?', answer: 'No. The form asks for a quotation. Nothing is booked, scheduled or paid for until you have read the written quotation and agreed to it.' },
            { question: 'Do I have to sign up for regular cleaning?', answer: 'No. “How often” in the form is only a preference so we can price it properly. There is no subscription and no contract through this website.' },
            { question: 'Do you bring your own products and equipment?', answer: 'Usually, yes. If you would rather we used yours — for example because of allergies or a floor that needs a particular product — say so in the form.' },
            { question: 'How do you get in?', answer: 'We arrange that with you directly once you have accepted a quotation, never through this website. Please do not send key-safe codes, alarm details or when the home is empty in the form.' },
            { question: 'Can you clean outside office hours?', answer: 'Yes — early mornings, evenings or weekends, whatever suits the building. Mention it in the form and we include it in the quotation.' },
          ],
        },
      ],
    },
    {
      id: 'privacy',
      label: 'Privacy page',
      description: 'Check this text against how you actually handle requests before you publish.',
      fields: [
        {
          id: 'privacy.body',
          type: 'longText',
          label: 'Text',
          maxLength: 5000,
          default:
            'When you send a request through this website, we receive what you enter: your name, your email address and/or phone number, the area (and postcode, if you give it), your answers about the space and any note. We use them only to reply to you and to prepare a quotation.\n\nThe form never asks for door or key-safe codes, alarm details or when a property is empty, and we ask you not to include them. Access is arranged in person once a quotation is accepted.\n\nYour request is stored in this website’s own database, which only the owners of the business can open after signing in. It is never sold or used for advertising.\n\nThis website does not use advertising or tracking cookies, and the request form does not save what you type in your browser.\n\nWe keep requests for as long as we need them to reply, to quote and to keep basic business records, then delete them. To see, correct or delete what we hold about you, contact us using the details on the Contact page.',
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [
        { id: 'footer.note', type: 'text', label: 'Short line', default: 'Cleaning for homes and workplaces.', maxLength: 80 },
        { id: 'footer.legal', type: 'text', label: 'Legal line', default: '', maxLength: 160, help: 'Optional, e.g. your company name and registration number. Leave empty to hide it.' },
        { id: 'footer.instagram', type: 'link', label: 'Instagram address', default: '', allow: ['https'], help: 'Optional: https://www.instagram.com/…' },
        { id: 'footer.ownerLink', type: 'toggle', label: 'Show “Owner sign-in” in the footer', default: true },
      ],
    },
    {
      id: 'seo',
      label: 'Search engines',
      fields: [
        { id: 'seo.description', type: 'longText', label: 'Home page description', default: 'Regular and one-off cleaning for homes, offices and shared buildings. Ask for a free, written quotation in two minutes.', maxLength: 300, help: 'What search results show under your name: one or two plain sentences.' },
      ],
    },
  ],
});

export default siteContent;
