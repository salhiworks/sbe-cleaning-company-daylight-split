import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { collectErrors, PAGES, sideways, signInToDemo, solidPng, WIDTHS } from './site';

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`${path} — one h1, no errors, every image described, nothing sideways`, async ({ page }) => {
      const errors = collectErrors(page);
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main')).toBeVisible();
      // Every image has an alternative text attribute (empty only when a link or caption already names it).
      expect(await page.locator('img:not([alt])').count()).toBe(0);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        expect(await sideways(page), `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
      expect(errors).toEqual([]);
    });
  }
});

test('a built page is drawn once: when nothing changed since the build, its live refresh changes nothing', async ({ page }) => {
  for (const path of ['/', '/projects/studio-flat/', '/services/office-cleaning/', '/quote/']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-live-data', 'unchanged');
  }
});

test('an unknown address answers 404 with a "Page not found" page and the way back', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto('/no-such-page/', { waitUntil: 'networkidle' });
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.locator('main').getByRole('link', { name: 'Home' })).toBeVisible();
  await expect(page.locator('main').getByRole('link', { name: 'Get a quote' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the demo is never indexed and says it is a demo on every page', async ({ page, request }) => {
  test.skip(!!process.env.CLEARDAY_LIVE, 'a live build is indexed (see the next test)');
  // The demo build: noindex everywhere, no canonical, no structured data, no sitemap (the engine's rule).
  for (const path of ['/', '/services/deep-cleaning/', '/quote/']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.getByRole('note').first()).toContainText('Demo website');
    await expect(page).toHaveTitle(/Clearday/);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
  }
  expect((await request.get('/sitemap.xml')).status()).toBe(404);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});

test('the header menu works on a phone, and the current page is marked', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/about/');
  const menu = page.locator('.nav-sheet summary');
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(page.locator('.nav-sheet').getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.nav-sheet').getByRole('link', { name: 'Get a quote' })).toBeVisible();
  await page.locator('.nav-sheet').getByRole('link', { name: 'Services' }).click();
  await expect(page).toHaveURL(/\/services\/$/);
});

test('the two doors: home and workplace each list their services, and each one starts a quote with it chosen', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const home = page.getByRole('article', { name: 'For your home' });
  const work = page.getByRole('article', { name: 'For your workplace' });
  await expect(home.getByRole('link', { name: /Regular home cleaning/ })).toBeVisible();
  await expect(home.getByRole('link', { name: /Office cleaning/ })).toHaveCount(0);
  await expect(work.getByRole('link', { name: /Office cleaning/ })).toBeVisible();
  await expect(work.getByRole('link', { name: /Communal areas/ })).toBeVisible();
  // Work that happens in both (after building work) is behind both doors.
  await expect(home.getByRole('link', { name: /After building work/ })).toBeVisible();
  await expect(work.getByRole('link', { name: /After building work/ })).toBeVisible();
  await expect(page.getByText('Demonstration photographs', { exact: true })).toBeVisible();
  await work.getByRole('link', { name: /Office cleaning/ }).click();
  await expect(page).toHaveURL(/\/quote\/\?service=office-cleaning$/);
  // The clean is already answered: the form opens on the next card, the first folded to its summary.
  await expect(page.locator('.fold--open')).toContainText('The space');
  await expect(page.locator('.fold--done')).toContainText('Office cleaning');
  await expect(page.getByRole('group', { name: 'What kind of premises?' })).toBeVisible();
});

test('the services page groups services by door, and every service page states its door and price', async ({ page }) => {
  await page.goto('/services/');
  await expect(page.getByRole('heading', { level: 2, name: 'For your home' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'For your workplace' })).toBeVisible();
  await page.goto('/services/move-in-move-out-cleaning/');
  await expect(page.locator('.service-hero .door-pill')).toHaveText('Home');
  await expect(page.getByText('From £220')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Included' })).toBeVisible();
});

test('no photograph is shown twice on a page: every image on the home page and the service pages comes from a different original', async ({ page }) => {
  // photos.json names each bundled photo's original (`master`) and, when several originals show one real place, that `place`:
  // two ids cut from one original, or two frames of one room, count as the same photograph.
  const spec = JSON.parse(readFileSync(new URL('../photos.json', import.meta.url), 'utf8')) as { photos: { id: string; master: string; place?: string }[] };
  const masterOf = new Map(spec.photos.map((p) => [p.id, p.place ?? p.master]));
  const paths = ['/', '/services/', ...['regular-home-cleaning', 'deep-cleaning', 'move-in-move-out-cleaning', 'office-cleaning', 'communal-area-cleaning', 'after-builders-cleaning'].map((s) => `/services/${s}/`)];
  for (const path of paths) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const srcs = await page.locator('main img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src') ?? ''));
    const masters = srcs.map((src) => /\/photos\/([a-z0-9-]+)-\d+\.(?:webp|avif)$/.exec(src)?.[1]).filter((id): id is string => !!id).map((id) => masterOf.get(id) ?? id);
    expect(masters.length, `${path}: bundled photos found`).toBeGreaterThan(path === '/' ? 8 : 0);
    expect(masters.filter((m, i) => masters.indexOf(m) !== i), `${path}: originals shown more than once`).toEqual([]);
  }
});

test('spaces: filtering homes and workplaces, and the example label on every space', async ({ page }) => {
  await page.goto('/projects/', { waitUntil: 'networkidle' });
  await expect(page.locator('.example-card')).toHaveCount(7);
  await expect(page.getByText('Every space here is an example illustrated with stock photographs')).toBeVisible();
  await page.getByRole('button', { name: 'Workplaces' }).click();
  await expect(page.locator('.example-card')).toHaveCount(2);
  await expect(page.getByRole('status')).toHaveText('2 spaces shown');
  await page.getByRole('button', { name: 'Homes' }).click();
  await expect(page.locator('.example-card')).toHaveCount(5);
  await page.getByRole('button', { name: 'All' }).click();
  await expect(page.locator('.example-card')).toHaveCount(7);
  await page.goto('/projects/open-plan-office/');
  await expect(page.getByText("Example — stock photographs, not this business's own work or client.")).toBeVisible();
});

test('a late font never re-wraps the headline: the metric-matched fallback keeps the hero in place', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'measured in Chromium (the fallback faces are measured there)');
  // The fallback faces were sized against Arial: on a machine without it (a Linux CI runner)
  // there is nothing to measure against — say so instead of failing.
  await page.goto('/', { waitUntil: 'networkidle' });
  // Asked the way the fallback faces ask — local() — because a family name alone can be
  // aliased to a look-alike (Linux maps "Arial" to Liberation Sans) that local() never finds.
  const hasArial = await page.evaluate(() =>
    new FontFace('arial-probe', "local('Arial'), local('ArialMT')").load().then(() => true, () => false),
  );
  test.skip(!hasArial, 'the local fallback font (Arial) is not installed on this machine');
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const measure = async () =>
      page.evaluate(() => {
        const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        return { h1: Math.round(r('#hero-title').height), cta: Math.round(r('.hero-actions .button').top) };
      });
    // Without the web fonts (blocked): the fallback faces.
    await page.route(/\.woff2$/, (route) => route.abort());
    await page.goto('/', { waitUntil: 'networkidle' });
    const fallback = await measure();
    await page.unroute(/\.woff2$/);
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const loaded = await measure();
    expect(Math.abs(fallback.h1 - loaded.h1), `headline height at ${width}px`).toBeLessThanOrEqual(4);
    expect(Math.abs(fallback.cta - loaded.cta), `button position at ${width}px`).toBeLessThanOrEqual(8);
  }
});

test('owner dashboard: a published accent colour reaches the website', async ({ page }) => {
  await signInToDemo(page);
  await page.goto('/admin/#/website');
  await page.getByText('Plum', { exact: true }).click();
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText(/Draft saved/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Publish' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByText(/Published now/).first()).toBeVisible();
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.site')).toHaveAttribute('style', /--accent:\s*#71407e/);
  const bg = await page.locator('.hero-actions .button--primary').evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(bg).toBe('rgb(113, 64, 126)');
});

test('before and after: an owner pairs two photos, and visitors get a slider that works with the keyboard', async ({ page }) => {
  // The bundled demo has no before/after (no genuine matching stock pair exists), so the owner adds
  // one in the demo dashboard — with two plain synthetic images, never unrelated photographs.
  await signInToDemo(page);
  await page.goto('/admin/#/projects');
  await page.getByRole('link', { name: /An empty room between tenants/ }).first().click();
  await page.locator('#sbe-photos input[type=file]').setInputFiles([
    { name: 'before.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [168, 160, 150]) },
    { name: 'after.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [240, 246, 247]) },
  ]);
  for (const [n, role] of [[2, 'Before'], [3, 'After']] as const) {
    await page.getByLabel(`Describe photo ${n}`).fill(`Test image ${role.toLowerCase()}`);
    await page.locator('#sbe-photos .sbe-image-card').nth(n - 1).getByLabel('Shows').selectOption({ label: role });
  }
  await page.getByRole('button', { name: 'Save photos' }).click();
  await expect(page.getByText('Photos saved')).toBeVisible();
  await page.goto('/projects/empty-room/', { waitUntil: 'networkidle' });
  const slider = page.getByRole('slider', { name: /Compare before and after/ });
  await expect(slider).toHaveValue('50');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('52');
  await expect(slider).toHaveAttribute('aria-valuetext', '52% before, 48% after');
});

test('a live build: canonical address, structured data from the business facts, sitemap', async ({ page, request }) => {
  // Runs against a LIVE build only (CLEARDAY_URL=… CLEARDAY_LIVE=1, the local stand-in rehearsal).
  test.skip(!process.env.CLEARDAY_LIVE, 'the demo build has no canonical, structured data or sitemap by design');
  const site = process.env.CLEARDAY_SITE_URL ?? 'https://www.clearday-cleaning.example/';
  await page.goto('/services/office-cleaning/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site}services/office-cleaning/`);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  const text = ld.join('\n');
  expect(text).toContain('LocalBusiness');
  expect(text).toContain('Office cleaning');
  expect(text).not.toMatch(/aggregateRating|review/i);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of ['', 'services/', 'services/deep-cleaning/', 'about/', 'areas/', 'contact/', 'quote/']) expect(sitemap).toContain(`<loc>${site}${path}</loc>`);
});
