import { expect, test, type Page } from '@playwright/test';
import { collectErrors, signInToDemo } from './site';

async function openForm(page: Page, query = '') {
  await page.goto('/quote/' + query, { waitUntil: 'networkidle' });
  await expect(page.locator('form.fold-form')).toBeVisible();
}

test('from the clean to a receipt: four cards that fold into the review, and an honest demo receipt', async ({ page }) => {
  const errors = collectErrors(page);
  await openForm(page);
  await expect(page.locator('.fold--open')).toContainText('The clean');
  await page.locator('.fold--open').getByText('Regular home cleaning', { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /The space/ })).toBeFocused();
  await expect(page.locator('.fold--done').first()).toContainText('Regular home cleaning');
  await page.getByRole('group', { name: 'What kind of home?' }).getByText('Flat or apartment', { exact: true }).click();
  await page.getByRole('button', { name: 'One more: bedrooms' }).click();
  await page.getByRole('button', { name: 'One more: bedrooms' }).click();
  await expect(page.getByLabel('Bedrooms', { exact: true })).toHaveValue('1');
  await page.getByLabel('Bathrooms and shower rooms', { exact: true }).fill('1');
  await page.getByRole('group', { name: 'How often would you like a clean?' }).getByText('Every two weeks', { exact: true }).click();
  await page.getByRole('group', { name: 'Any pets at home?' }).getByText('No', { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /Where/ })).toBeFocused();
  await expect(page.getByText(/Please don’t include key-safe or alarm codes/)).toBeVisible();
  await page.getByLabel('Area or neighbourhood').fill('Headingley');
  await page.getByLabel(/Postcode/).fill('LS6 1AA');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@clearday-visitor.example');
  await page.getByRole('group', { name: /How should we reply/ }).getByText('Email', { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();

  // The review is the four folded cards above the send button.
  await expect(page.getByRole('heading', { name: 'Ready to send' })).toBeFocused();
  const done = page.locator('.fold--done');
  await expect(done).toHaveCount(4);
  await expect(done.nth(1)).toContainText('Flat or apartment · Bedrooms: 1 · Bathrooms and shower rooms: 1 · Every two weeks');
  await expect(done.nth(2)).toContainText('Headingley, LS6 1AA');
  await expect(done.nth(3)).toContainText('reply by email');
  await expect(page.getByText('This asks for a quotation — it is not a booking.')).toBeVisible();
  await page.getByRole('button', { name: 'Send request' }).click();

  const receipt = page.locator('.receipt');
  await expect(receipt).toBeFocused();
  await expect(receipt).toContainText('Demo request recorded');
  await expect(receipt).toContainText('Demo request — it was not sent to anyone.');
  await expect(receipt.locator('.receipt-reference')).toHaveText(/^DEMO/);
  await expect(receipt).toContainText('Nothing is booked unless you accept the quotation.');
  await page.getByRole('button', { name: 'Start another request' }).click();
  await expect(page.locator('.fold--open')).toContainText('The clean');
  expect(errors).toEqual([]);
});

test('a card cannot be skipped: the problems are listed, linked and the first one focused', async ({ page }) => {
  await openForm(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose a service.');
  await expect(page.getByRole('radio', { name: 'Regular home cleaning' })).toBeFocused();
  await page.locator('.fold--open').getByText('Office cleaning', { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose an option.');
  await expect(page.getByRole('group', { name: 'What kind of premises?' })).toHaveAttribute('aria-describedby', /error/);
  // A wrong number is caught too.
  await page.getByLabel('Roughly how large is it?').fill('lots');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText(/number/i);
});

test('changing an answered card returns straight to the review', async ({ page }) => {
  await openForm(page, '?service=communal-area-cleaning');
  await page.getByRole('group', { name: 'What kind of building?' }).getByText('A block of flats', { exact: true }).click();
  await page.getByLabel('How many floors share the stairs?', { exact: true }).fill('4');
  await page.getByRole('group', { name: 'Which shared areas?' }).getByText('Stairs and landings', { exact: true }).click();
  await page.getByRole('group', { name: 'How often would you like a clean?' }).getByText('Once a week', { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or neighbourhood').fill('Roundhay');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Sam Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0113 496 0999');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Ready to send' })).toBeVisible();
  await page.getByRole('button', { name: /Change\s*where/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Where/ })).toBeFocused();
  await page.getByLabel('Area or neighbourhood').fill('Oakwood');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Ready to send' })).toBeFocused();
  await expect(page.locator('.fold--done').nth(2)).toContainText('Oakwood');
});

test('contact details: an email or a phone is needed, and a chosen reply method needs its detail', async ({ page }) => {
  await openForm(page, '?service=after-builders-cleaning');
  await page.getByRole('group', { name: 'Is it a home or a workplace?' }).getByText('A home', { exact: true }).click();
  await page.getByRole('group', { name: 'How much of it was worked on?' }).getByText('One room', { exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or neighbourhood').fill('Kirkstall');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Sam Example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter an email address or a phone number.');
  await page.getByRole('group', { name: /How should we reply/ }).getByText('Phone call', { exact: true }).click();
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@clearday-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Add your phone number, or choose another way to contact you.');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0113 496 0999');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Ready to send' })).toBeVisible();
});

test('the form never asks for access codes, alarm details, keys or when the home is empty', async ({ page }) => {
  // Every service's questions, opened one after another.
  for (const slug of ['regular-home-cleaning', 'deep-cleaning', 'move-in-move-out-cleaning', 'office-cleaning', 'communal-area-cleaning', 'after-builders-cleaning']) {
    await openForm(page, `?service=${slug}`);
    const asked = (await page.locator('.fold--open .field-label').allInnerTexts()).join(' | ');
    expect(asked, slug).not.toMatch(/code|alarm|key|empty|away|absent|holiday/i);
  }
});

test('an inquiry sent on the website arrives in the owner dashboard', async ({ page }) => {
  await openForm(page, '?service=deep-cleaning');
  await page.getByRole('group', { name: 'What kind of home?' }).getByText('Detached house', { exact: true }).click();
  await page.getByLabel('Bedrooms', { exact: true }).fill('4');
  await page.getByLabel('Bathrooms and shower rooms', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or neighbourhood').fill('Horsforth');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Morgan Testcase');
  await page.getByRole('textbox', { name: /^Email/ }).fill('morgan@clearday-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Send request' }).click();
  const reference = (await page.locator('.receipt-reference').innerText()).trim();
  await signInToDemo(page);
  await page.goto('/admin/#/leads');
  await expect(page.getByText('Morgan Testcase')).toBeVisible();
  await page.getByText('Morgan Testcase').click();
  await expect(page.getByText(reference).first()).toBeVisible();
  await expect(page.getByText('Horsforth').first()).toBeVisible();
});

test('while the business pauses requests, the form gives way to the phone and email', async ({ page }) => {
  await signInToDemo(page);
  await page.goto('/admin/#/settings/inquiries');
  const toggle = page.getByRole('switch', { name: 'Take requests online' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.locator('form').filter({ has: toggle }).getByRole('button', { name: /^Save/ }).click();
  await expect(page.getByRole('status').or(page.getByRole('alert')).filter({ hasText: /saved/i }).first()).toBeVisible();
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Online requests are paused' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.quote-main').getByRole('link', { name: '0113 496 0352' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
});
