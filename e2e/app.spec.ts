import { expect, test } from '@playwright/test';

test('affiche les films à l’affiche', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/tabs\/films$/);
  await expect(page.getByRole('heading', { name: 'À l’affiche' })).toBeVisible();
  await expect(page.locator('.poster-card').first()).toBeVisible();
});

test('réserver, payer et obtenir un billet', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#email', 'user@thepa.fr');
  await page.fill('#password', 'thepa1234');
  await page.locator('form button[type=submit]').click();
  await expect(page).toHaveURL(/\/tabs\/films$/);

  await page.locator('.poster-card').first().click();
  // Demain : il reste forcément des séances à venir.
  await page.locator('.date-strip .date').nth(1).click();
  await page.locator('.showtime:not([aria-disabled="true"])').first().click();

  const free = page.locator('.seatmap .seat:not([disabled])');
  await free.nth(0).click();
  await free.nth(1).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Réserver' }).click();

  await expect(page).toHaveURL(/\/checkout$/);
  await page.fill('#holder', 'Camille Martin');
  await page.getByRole('button', { name: 'Payer' }).click();

  await expect(page).toHaveURL(/\/bookings\/[^/]+$/);
  await expect(page.locator('.ticket .code')).toHaveText(/^THP-/);
});
