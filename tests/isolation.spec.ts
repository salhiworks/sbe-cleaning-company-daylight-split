import { expect, test } from '@playwright/test';
import { signInToDemo } from './site';

// The demo runs entirely in the browser: no request ever leaves for Supabase,
// Resend or any other host — not while browsing, sending a request, or using
// the demo dashboard.
test('the demo never contacts Supabase, Resend or any third-party host', async ({ page, baseURL }) => {
  test.skip(!!process.env.CLEARDAY_LIVE, 'a live build talks to its own backend by design');
  const origin = new URL(baseURL!).origin;
  const outside: string[] = [];
  page.on('request', (r) => {
    const url = r.url();
    if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
  });
  for (const path of ['/', '/services/', '/services/office-cleaning/', '/projects/', '/projects/studio-flat/', '/about/', '/areas/', '/contact/', '/privacy/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }
  await page.goto('/quote/?service=regular-home-cleaning', { waitUntil: 'networkidle' });
  await page.getByRole('group', { name: 'What kind of home?' }).getByText('Flat or apartment', { exact: true }).click();
  await page.getByLabel('Bedrooms', { exact: true }).fill('1');
  await page.getByLabel('Bathrooms and shower rooms', { exact: true }).fill('1');
  await page.getByRole('group', { name: 'How often would you like a clean?' }).getByText('Just once', { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or neighbourhood').fill('Meanwood');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Iso Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('iso@clearday-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  await signInToDemo(page);
  for (const hash of ['#/leads', '#/website', '#/services', '#/projects', '#/settings']) {
    await page.goto(`/admin/${hash}`, { waitUntil: 'networkidle' });
  }
  expect(outside.filter((u) => /supabase|resend/i.test(u)), 'Supabase or Resend').toEqual([]);
  expect(outside, 'any other host').toEqual([]);
});
