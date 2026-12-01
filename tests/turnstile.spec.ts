import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { collectErrors } from './site';

// The optional security check (Cloudflare Turnstile, README → "A security
// check on the form"). Off — no VITE_TURNSTILE_SITE_KEY, the default — it
// leaves no trace. Built with a site key, the demo shows the engine's
// simulated check and still never contacts Cloudflare.
const CLOUDFLARE = /challenges\.cloudflare\.com/;
/** playwright.config.ts serves the demo built with Cloudflare's test site key (dist-turnstile/) here. */
const TURNSTILE_DEMO = 'http://127.0.0.1:4423';

/** Every request the page makes. */
function requests(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  return urls;
}

async function toCheckStep(page: Page) {
  await page.goto('/quote/?service=regular-home-cleaning', { waitUntil: 'networkidle' });
  await page.getByRole('group', { name: 'What kind of home?' }).getByText('Flat or apartment', { exact: true }).click();
  await page.getByLabel('Bedrooms', { exact: true }).fill('1');
  await page.getByLabel('Bathrooms and shower rooms', { exact: true }).fill('1');
  await page.getByRole('group', { name: 'How often would you like a clean?' }).getByText('Just once', { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or neighbourhood').fill('Meanwood');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@clearday-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Ready to send' })).toBeVisible();
}

test('Turnstile off (no site key): no security check, nothing from Cloudflare, and the form sends as before', async ({ page }) => {
  test.skip(!!process.env.CLEARDAY_URL, 'this build may have a site key; the demo build without one is the default');
  const errors = collectErrors(page);
  const urls = requests(page);
  await toCheckStep(page);
  await expect(page.locator('.sbe-turnstile, [data-sbe-turnstile]')).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Security check' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeFocused();
  await expect(page.locator('.receipt')).toContainText('Demo request recorded');
  expect(urls.filter((u) => CLOUDFLARE.test(u)), 'requests to Cloudflare').toEqual([]);
  await expect(page.locator('script[src*="challenges.cloudflare.com"], iframe[src*="challenges.cloudflare.com"]')).toHaveCount(0);
  expect(page.frames().filter((f) => CLOUDFLARE.test(f.url()))).toEqual([]);
  expect(errors).toEqual([]);
});

test.describe('built with a site key (Cloudflare’s test key), in the demo', () => {
  test.skip(!!process.env.CLEARDAY_URL, 'needs the local test build (playwright.config.ts)');
  test.use({ baseURL: TURNSTILE_DEMO });

  test('the simulated check sits before the send button, the request is recorded, and Cloudflare is never contacted', async ({ page }) => {
    const errors = collectErrors(page);
    const urls = requests(page);
    await toCheckStep(page);
    const check = page.getByRole('group', { name: 'Security check' });
    await expect(check).toBeVisible();
    await expect(check).toHaveAttribute('data-sbe-turnstile', 'simulated');
    await expect(check).toContainText('simulated in the demo');
    const send = page.getByRole('button', { name: 'Send request' });
    expect((await check.boundingBox())!.y).toBeLessThan((await send.boundingBox())!.y);
    await send.click();
    await expect(page.locator('.receipt')).toBeFocused();
    await expect(page.locator('.receipt')).toContainText('Demo request recorded');
    const origin = new URL(TURNSTILE_DEMO).origin;
    expect(urls.filter((u) => !u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:')), 'requests to another host').toEqual([]);
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('the check appears on the last step only', async ({ page }) => {
    await page.goto('/quote/', { waitUntil: 'networkidle' });
    await expect(page.locator('.fold--open')).toBeVisible();
    await expect(page.locator('[data-sbe-turnstile]')).toHaveCount(0);
  });

  test('axe: the check step with the simulated check', async ({ page, browserName }) => {
    // As in a11y.spec.ts: Firefox crashes the page when axe-core runs mid-form (test tooling, TESTING.md).
    test.skip(browserName === 'firefox', 'Firefox crashes when axe-core runs mid-form (test tooling, documented in TESTING.md)');
    await toCheckStep(page);
    await expect(page.getByRole('group', { name: 'Security check' })).toBeVisible();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)).toEqual([]);
  });
});
