import { expect, test } from '@playwright/test';
import { PAGES } from './site';

// index.html names no language: the engine writes the business's own locale
// (Settings → Region and currency) into every page it builds — en-GB for the
// demo business. CUSTOMIZE.md, "Selling outside the UK".
test('every built page declares the business’s language (en-GB in the demo)', async ({ request }) => {
  test.skip(!!process.env.CLEARDAY_URL, 'another build may belong to a business with another locale');
  for (const path of [...PAGES, '/no-such-page/']) {
    const html = await (await request.get(path)).text();
    expect(/<html\b[^>]*\blang="([^"]*)"/.exec(html)?.[1], path).toBe('en-GB');
  }
});
