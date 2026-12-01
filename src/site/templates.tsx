// The pages search engines read, written at build time by the engine's Vite
// plugin from the business's PUBLISHED data (never drafts, leads or secrets).
// Each page is the same React tree the browser renders, plus the data it was
// rendered from, so the browser takes over the HTML without a flash.
// This module must not import 'virtual:service-business-engine' (it runs in Node).
import { renderToString } from 'react-dom/server';
import type { CustomPage, PageContext, PageTemplates } from '@profitstudio/service-business-engine/vite';
import { Site } from '../Site';
import type { Route, SiteData } from './model';
import { text } from './model';

/** The data a page renders from: public data only, the full story of this page's example only. */
function dataFor(ctx: PageContext, route: Route): SiteData {
  const projects = ctx.site.projects.map(({ story: _story, ...summary }) => summary);
  return {
    mode: ctx.mode,
    business: ctx.site.business,
    services: ctx.site.services,
    areas: ctx.site.areas,
    projects,
    project: route.kind === 'project' ? (ctx.site.projects.find((p) => p.slug === route.slug) ?? null) : null,
    values: ctx.values,
  };
}

/** JSON safe inside <script type="application/json">: no "</script>", no "<!--". */
const json = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

function render(ctx: PageContext, route: Route): string {
  const data = dataFor(ctx, route);
  const html = renderToString(<Site data={data} route={route} env={{ base: ctx.base, mediaUrl: (path) => ctx.mediaUrl(path), mediaSrcset: (path) => ctx.mediaSrcset(path), engine: null, schema: null }} />);
  return `<div id="app">${html}</div><script type="application/json" id="clearday-data">${json(data)}</script>`;
}

const page = (path: CustomPage['path'], kind: Route['kind'], title: CustomPage['title'], description: CustomPage['description'], sitemap = true): CustomPage => ({
  path,
  title,
  description,
  sitemap,
  render: (ctx) => render(ctx, { kind } as Route),
});

export const templates: PageTemplates = {
  home: (ctx) => render(ctx, { kind: 'home' }),
  service: (ctx, p) => render(ctx, { kind: 'service', slug: p.service!.slug }),
  projects: (ctx) => render(ctx, { kind: 'projects' }),
  project: (ctx, p) => render(ctx, { kind: 'project', slug: p.project!.slug }),
  pages: [
    page('services', 'services', 'Cleaning services', (ctx) => `${ctx.site.services.map((s) => s.name).join(', ')} — ${ctx.site.business.name}.`),
    page('about', 'about', (ctx) => text(ctx.values, 'about.title') || 'About', (ctx) => text(ctx.values, 'about.intro') || null),
    page('areas', 'areas', (ctx) => text(ctx.values, 'areas.title') || 'Where we clean', (ctx) => (ctx.site.areas.length ? `${ctx.site.business.name} cleans in ${ctx.site.areas.map((a) => a.name).join(', ')}.` : null)),
    page('contact', 'contact', 'Contact', (ctx) => text(ctx.values, 'contact.intro') || null),
    page('quote', 'quote', 'Get a quote', (ctx) => `Ask ${ctx.site.business.name} for a cleaning quotation: home or workplace, the kind of clean and how to reach you. It is not a booking.`),
    page('privacy', 'privacy', 'Privacy and your request', (ctx) => `How ${ctx.site.business.name} handles the details sent through this website.`),
  ],
  notFound: (ctx) => render(ctx, { kind: 'notFound' }),
};

export default templates;
