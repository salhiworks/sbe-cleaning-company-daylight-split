// The browser side of every page. A built page already holds its HTML and the
// data it was rendered from (#clearday-data): React takes it over as it is, then
// reads the business's current public data so anything the owner published
// since the build shows at once. Without a built page (development, or a page
// published after the build, served by 404.html) it renders from the data it
// reads.
import { StrictMode, useEffect, useState } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { engine, engineMode, page, siteContent, turnstileSiteKey } from 'virtual:service-business-engine';
import '@fontsource-variable/lexend/wght.css';
import '@fontsource-variable/figtree/wght.css';
import './styles/index.css';
import { Site } from './Site';
import type { SiteEnv } from './site/context';
import { loadSiteData } from './site/load';
import { routeOf, type Route, type SiteData } from './site/model';

const env: SiteEnv = {
  base: import.meta.env.BASE_URL,
  mediaUrl: (path) => engine.media.url(path),
  mediaSrcset: (path) => engine.media.srcset(path),
  engine,
  schema: siteContent,
  turnstileSiteKey,
};

/**
 * Run `fn` once the page has loaded and the browser is idle (or after `timeout`
 * at the latest). A built page is complete without its live refresh, so the
 * refresh — and the Supabase library it loads — never competes with the
 * page's own HTML, fonts and photos.
 */
function whenIdle(fn: () => void, timeout = 3000): () => void {
  let cancelled = false;
  let handle: number | undefined;
  const run = () => {
    if (cancelled) return;
    if (typeof requestIdleCallback === 'function') handle = requestIdleCallback(() => !cancelled && fn(), { timeout });
    else handle = window.setTimeout(() => !cancelled && fn(), 200);
  };
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener('load', run);
    if (handle !== undefined) {
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(handle);
      clearTimeout(handle);
    }
  };
}

/** Data in a canonical form: the same values compare equal whatever their key order. */
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return Object.fromEntries(Object.keys(record).sort().map((key) => [key, canonical(record[key])]));
  }
  return value;
}

/** Whether fresh data says nothing the page does not already show (then it needs no new render). */
function sameData(shown: SiteData | null, fresh: SiteData): boolean {
  if (!shown) return false;
  const text = (d: SiteData) => JSON.stringify(canonical({ ...d, preview: d.preview ?? null }));
  return text(shown) === text(fresh);
}

function readSnapshot(): SiteData | null {
  try {
    const raw = document.getElementById('clearday-data')?.textContent;
    return raw ? (JSON.parse(raw) as SiteData) : null;
  } catch {
    return null;
  }
}

function App({ initial, route, built }: { initial: SiteData | null; route: Route; built: boolean }) {
  const [data, setData] = useState<SiteData | null>(initial);
  const [failed, setFailed] = useState(false);
  // A service or project page that was not built (published since) waits for the live data
  // instead of flashing "Page not found".
  const [settled, setSettled] = useState(built || (route.kind !== 'service' && route.kind !== 'project'));
  useEffect(() => {
    let active = true;
    const refresh = () =>
      void loadSiteData(engine, siteContent, route, engineMode, initial).then((fresh) => {
        if (!active) return;
        // Nothing published since the build: keep the page as it is (no second render of the whole site).
        const unchanged = fresh !== null && sameData(initial, fresh);
        if (fresh && !unchanged) setData(fresh);
        else if (!fresh && !initial) setFailed(true);
        if (fresh) document.documentElement.dataset.liveData = unchanged ? 'unchanged' : 'updated';
        setSettled(true);
      });
    // A built page shows its HTML at once: refresh it once the page is idle. A page
    // that was not built (published since, or development) needs its data now.
    const cancel = built ? whenIdle(refresh) : (refresh(), () => {});
    return () => {
      active = false;
      cancel();
    };
  }, [route, initial, built]);
  // A page shown through 404.html (published after the last build) gets its own tab title.
  useEffect(() => {
    if (built || !data || !settled) return;
    const name = data.business.name;
    const title =
      route.kind === 'project' ? data.project?.title : route.kind === 'service' ? data.services.find((s) => s.slug === route.slug)?.name : route.kind === 'projects' ? 'Spaces we look after' : null;
    if (title) document.title = `${title} | ${name}`;
  }, [built, data, settled, route]);
  if (data && settled) return <Site data={data} route={route} env={env} />;
  return (
    <main className="boot" aria-busy={!failed}>
      <p role="status">{failed ? 'This page could not be loaded. Check your connection and reload the page.' : 'Loading…'}</p>
    </main>
  );
}

const route = routeOf(page);
const snapshot = page.snapshot ? readSnapshot() : null;
const mount = document.getElementById('app');
if (snapshot && mount) {
  hydrateRoot(
    mount,
    <StrictMode>
      <App initial={snapshot} route={route} built />
    </StrictMode>,
  );
} else {
  // 404.html carries a rendered "Page not found" and its data: keep the data
  // (business, services…) for an address that turns out to be a page
  // published after the build, and render from scratch.
  const fallback = readSnapshot();
  const root = document.getElementById('root')!;
  root.replaceChildren();
  createRoot(root).render(
    <StrictMode>
      <App initial={fallback ? { ...fallback, project: null } : null} route={route} built={false} />
    </StrictMode>,
  );
}
