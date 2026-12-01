// What every page renders from: the business's PUBLIC data (exactly what the
// engine's public API returns) and the resolved website content. The same
// object is rendered at build time (templates.tsx) and in the browser
// (main.tsx), which is what lets the browser take over the built HTML.
import type { Business, Project, ProjectImage, ProjectSummary, Service, ServiceArea } from '@profitstudio/service-business-engine';

export type SiteMode = 'live' | 'demo' | 'preview' | 'unconfigured';

export interface SiteData {
  mode: SiteMode;
  business: Business;
  services: Service[];
  areas: ServiceArea[];
  projects: ProjectSummary[];
  /** The full project of an example page (with its story), else null. */
  project: Project | null;
  /** Resolved website content: every field of content.ts, published value or default. */
  values: Record<string, unknown>;
  /** An owner's preview (?sbe-preview=1): showing the draft, or why it could not be shown. */
  preview?: 'draft' | 'not_authorized' | 'mfa_required' | 'error' | null;
}

export type Route =
  | { kind: 'home' }
  | { kind: 'services' }
  | { kind: 'service'; slug: string }
  | { kind: 'projects' }
  | { kind: 'project'; slug: string }
  | { kind: 'about' }
  | { kind: 'areas' }
  | { kind: 'contact' }
  | { kind: 'quote' }
  | { kind: 'privacy' }
  | { kind: 'notFound' };

/** The starter's own pages (templates.pages): path → route kind. */
export const OWN_PAGES = {
  services: 'services',
  about: 'about',
  areas: 'areas',
  contact: 'contact',
  quote: 'quote',
  privacy: 'privacy',
} as const satisfies Record<string, Route['kind']>;

export interface PageInfo {
  kind: 'home' | 'service' | 'projects' | 'project' | 'page' | 'notFound';
  slug: string | null;
}

/** The route of a page the engine named (virtual:service-business-engine's `page`). */
export function routeOf(page: PageInfo): Route {
  switch (page.kind) {
    case 'home':
      return { kind: 'home' };
    case 'service':
      return page.slug ? { kind: 'service', slug: page.slug } : { kind: 'notFound' };
    case 'projects':
      return { kind: 'projects' };
    case 'project':
      return page.slug ? { kind: 'project', slug: page.slug } : { kind: 'notFound' };
    case 'page': {
      const kind = page.slug ? (OWN_PAGES as Record<string, Route['kind']>)[page.slug] : undefined;
      return kind ? ({ kind } as Route) : { kind: 'notFound' };
    }
    default:
      return { kind: 'notFound' };
  }
}

// ---- Home or workplace ------------------------------------------------------

/**
 * Which "door" each service belongs to. Services are the owner's (dashboard);
 * the grouping is design, so it lives here. A service the owner adds later
 * with another slug appears under "Also" until it is added to this list.
 */
export type Door = 'home' | 'work' | 'both';
export const SERVICE_DOORS: Record<string, Door> = {
  'regular-home-cleaning': 'home',
  'deep-cleaning': 'home',
  'move-in-move-out-cleaning': 'home',
  'office-cleaning': 'work',
  'communal-area-cleaning': 'work',
  'after-builders-cleaning': 'both',
};
export const doorOf = (slug: string): Door | 'other' => SERVICE_DOORS[slug] ?? 'other';

/** The services grouped for the two doors, in the owner's order. */
export function servicesByDoor(services: Service[]): { home: Service[]; work: Service[]; both: Service[]; other: Service[] } {
  const groups = { home: [] as Service[], work: [] as Service[], both: [] as Service[], other: [] as Service[] };
  for (const s of services) groups[doorOf(s.slug)].push(s);
  return groups;
}

// ---- Reading content values (resolved, so every field exists) -------------

export const text = (values: Record<string, unknown>, id: string): string => {
  const v = values[id];
  return typeof v === 'string' ? v : '';
};
export const flag = (values: Record<string, unknown>, id: string): boolean => values[id] === true;
export interface ContentImage {
  path: string;
  alt?: string;
  width?: number;
  height?: number;
}
export const image = (values: Record<string, unknown>, id: string): ContentImage | null => {
  const v = values[id] as ContentImage | null | undefined;
  return v && typeof v === 'object' && typeof v.path === 'string' ? v : null;
};
export const list = <T extends Record<string, unknown>>(values: Record<string, unknown>, id: string): T[] => {
  const v = values[id];
  return Array.isArray(v) ? (v as T[]) : [];
};

/** Paragraphs from a long text (blank lines separate them). */
export const paragraphs = (value: string): string[] =>
  value
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Non-empty lines of a text. */
export const lines = (value: string): string[] =>
  value
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

/**
 * A service description by this starter's convention: lines starting with
 * "- " form the checklist of what is included; everything else is prose.
 */
export function splitDescription(description: string | null): { prose: string[]; included: string[] } {
  const prose: string[] = [];
  const included: string[] = [];
  for (const block of paragraphs(description ?? '')) {
    const ls = block.split('\n');
    if (ls.every((l) => /^\s*-\s+/.test(l))) included.push(...ls.map((l) => l.replace(/^\s*-\s+/, '').trim()).filter(Boolean));
    else prose.push(block);
  }
  return { prose, included };
}

/** The before/after pairs of an example, and its other images. */
export function imagePairs(images: ProjectImage[]): { pairs: Array<{ before: ProjectImage; after: ProjectImage }>; others: ProjectImage[] } {
  const pairs: Array<{ before: ProjectImage; after: ProjectImage }> = [];
  const used = new Set<ProjectImage>();
  for (const img of images) {
    if (img.role !== 'after' || img.pairKey === null) continue;
    const before = images.find((b) => b.role === 'before' && b.pairKey === img.pairKey);
    if (before) {
      pairs.push({ before, after: img });
      used.add(before).add(img);
    }
  }
  return { pairs, others: images.filter((i) => !used.has(i)) };
}

/** The image that represents an example: an "after", else the first. */
export function coverImage(project: ProjectSummary): ProjectImage | null {
  return project.images.find((i) => i.role === 'after') ?? project.images.find((i) => i.role !== 'before') ?? project.images[0] ?? null;
}

/** "YYYY-MM" → "September 2026". */
export function monthLabel(month: string | null, locale: string): string | null {
  if (!month || !/^\d{4}-\d{2}$/.test(month)) return null;
  const [y, m] = month.split('-').map(Number) as [number, number];
  return new Intl.DateTimeFormat(locale || 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
}
