import { expect, test } from '@playwright/test';
import { PAGES } from './site';

// Search engines and visitors without JavaScript get complete pages.
test.use({ javaScriptEnabled: false });

test.describe('without JavaScript', () => {
  for (const path of PAGES) {
    test(`${path} is readable and linked`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).not.toBeEmpty();
      await expect(page.locator('header nav').first().getByRole('link', { name: 'Services' })).toHaveCount(1);
      await expect(page.locator('footer')).toContainText('Privacy and your request');
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(200);
    });
  }

  test('the request page offers the phone and email instead of a form that cannot work', async ({ page }) => {
    await page.goto('/quote/');
    await expect(page.getByText('The request form needs JavaScript')).toBeVisible();
    await expect(page.getByRole('link', { name: /phone \(0113 496 0352\)/ })).toBeVisible();
    await expect(page.getByText('Loading the form…')).toBeHidden();
    await expect(page.getByText('When your home will be empty')).toBeVisible();
  });

  test('the two doors work as plain links', async ({ page }) => {
    await page.goto('/');
    const link = page.getByRole('article', { name: 'For your home' }).getByRole('link', { name: /Deep cleaning/ });
    await expect(link).toHaveAttribute('href', '/quote/?service=deep-cleaning');
  });

  test('a service page carries its description, its price and what is included', async ({ page }) => {
    await page.goto('/services/regular-home-cleaning/');
    await expect(page.getByRole('heading', { level: 1, name: 'Regular home cleaning' })).toBeVisible();
    await expect(page.getByText('From £55')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Included' })).toBeVisible();
    await expect(page.getByText('Vacuuming and mopping of every floor')).toBeVisible();
  });

  test('an example page shows every photograph of the space, described', async ({ page }) => {
    await page.goto('/projects/studio-flat/');
    const photos = page.locator('.example-photos img');
    expect(await photos.count()).toBe(2);
    for (const alt of await photos.evaluateAll((els) => els.map((e) => e.getAttribute('alt')))) expect(alt, 'every photograph is described').toBeTruthy();
  });

  test('the menu opens without JavaScript on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await page.locator('.nav-sheet summary').click();
    await expect(page.locator('.nav-sheet').getByRole('link', { name: 'Contact' })).toBeVisible();
  });
});
