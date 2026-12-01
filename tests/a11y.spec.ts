import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { PAGES } from './site';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const scan = async (page: Page) => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);

for (const path of [...PAGES, '/no-such-page/']) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(await scan(page)).toEqual([]);
  });
}

test('axe: the request form, card by card, with errors showing, the review and the receipt', async ({ page, browserName }) => {
  // Firefox 159 (Playwright's build) crashes the page when the form moves on after axe-core has run on it
  // (the collection's TESTING.md; reproduced in Phase 07B). Kept in Chromium and WebKit.
  test.skip(browserName === 'firefox', 'Firefox crashes after axe-core runs mid-form (test tooling, documented in TESTING.md)');
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Continue' }).click(); // errors shown
  expect(await scan(page)).toEqual([]);
  await page.locator('.fold--open').getByText('Deep cleaning', { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click(); // errors on the space card
  expect(await scan(page)).toEqual([]);
  await page.getByRole('group', { name: 'What kind of home?' }).getByText('Terraced house', { exact: true }).click();
  await page.getByLabel('Bedrooms', { exact: true }).fill('3');
  await page.getByLabel('Bathrooms and shower rooms', { exact: true }).fill('1');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or neighbourhood').fill('Meanwood');
  await page.getByRole('button', { name: 'Continue' }).click();
  expect(await scan(page)).toEqual([]);
  await page.getByLabel('Your name').fill('Alex Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0113 496 0777');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Ready to send' })).toBeFocused();
  expect(await scan(page)).toEqual([]);
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

test('keyboard: the skip link leads to the content and focus is always visible', async ({ page, browserName }) => {
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press(tab);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press(tab);
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return 'none';
      const s = getComputedStyle(el);
      return s.outlineStyle === 'none' || s.outlineWidth === '0px' ? 'none' : s.outlineStyle;
    });
    expect(outline).not.toBe('none');
  }
});

test('keyboard: the request form can be completed without a mouse', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari tabs to form controls only; the arrow keys below are the same in every browser');
  await page.goto('/quote/?service=regular-home-cleaning', { waitUntil: 'networkidle' });
  await expect(page.locator('.fold--open')).toContainText('The space');
  await page.locator('.fold--open .fold-head').focus();
  await page.keyboard.press('Tab'); // the first answer of "What kind of home?"
  await page.keyboard.press('ArrowDown'); // radios move with the arrow keys
  await expect(page.getByRole('radio', { name: 'Terraced house' })).toBeChecked();
  await page.getByLabel('Bedrooms', { exact: true }).focus();
  await page.keyboard.type('2');
  await page.getByRole('button', { name: 'One more: bathrooms and shower rooms' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Bathrooms and shower rooms', { exact: true })).toHaveValue('1');
  await page.getByRole('radio', { name: 'Every two weeks' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('radio', { name: 'Every two weeks' })).toBeChecked();
  await page.getByLabel('Bedrooms', { exact: true }).focus();
  await page.keyboard.press('Enter'); // submits the card
  await expect(page.getByRole('heading', { level: 2, name: /Where/ })).toBeFocused();
});

test('reduced motion: no transition runs, the doors do not grow', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  expect(await page.locator('.link-quiet').first().evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
  expect(await page.locator('.door').first().evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
  await page.locator('.door').first().hover();
  expect(await page.locator('.door').first().evaluate((el) => getComputedStyle(el).flexGrow)).toBe('1');
  await context.close();
});

test('touch targets: links and buttons in the header, form and footer are at least 44 px high', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/quote/', '/projects/studio-flat/', '/services/office-cleaning/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('header a, header summary, main button, main .pill, main .service-option, main .link-arrow, main .button, .door-services a, footer .footer-base a, .crumbs a')]
        .filter((el) => el.offsetParent !== null)
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}: ${Math.round(el.getBoundingClientRect().height)}px "${el.textContent?.trim().slice(0, 30)}"`),
    );
    expect(small, path).toEqual([]);
  }
});
