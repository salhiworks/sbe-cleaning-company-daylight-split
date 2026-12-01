import { createContext, useContext, useEffect, useState } from 'react';
import type { ServiceEngine, SiteContentSchema } from '@profitstudio/service-business-engine';
import type { Route, SiteData } from './model';

/** What differs between the build (templates.tsx) and the browser (main.tsx). */
export interface SiteEnv {
  /** Vite's base, e.g. "/" or "/cleaning/". */
  base: string;
  /** The public address of an uploaded image (engine.media.url). */
  mediaUrl: (path: string) => string | null;
  /** Every stored size of an uploaded image as a srcset (engine.media.srcset), or null for one size. */
  mediaSrcset: (path: string) => string | null;
  /** The engine in the browser; null while rendering at build time. */
  engine: ServiceEngine | null;
  /** The optional Cloudflare Turnstile site key (VITE_TURNSTILE_SITE_KEY); absent at build time and when Turnstile is off. */
  turnstileSiteKey?: string | null;
  schema: SiteContentSchema | null;
}

interface SiteContextValue {
  data: SiteData;
  env: SiteEnv;
  route: Route;
}

const SiteContext = createContext<SiteContextValue | null>(null);
export const SiteProvider = SiteContext.Provider;

export function useSite(): SiteContextValue {
  const value = useContext(SiteContext);
  if (!value) throw new Error('useSite() outside <Site>');
  return value;
}

/** A link inside the site, with the base. */
export function useHref(): (path: string) => string {
  const { env } = useSite();
  return (path: string) => env.base + path.replace(/^\//, '');
}

/**
 * False during the build's render and the browser's first render (so both
 * produce the same HTML), true once the page is interactive. Interactive
 * parts (the request form, the before/after slider) appear only then.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
