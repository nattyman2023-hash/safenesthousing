import { test, expect } from '@playwright/test';
import { prisma } from './db-reset';
import { waitForHydratedForm } from './hydration';

/**
 * The public experience added in the redesign: the guided referral form, the cookie consent
 * controls (UK GDPR / PECR), and the quick-exit safety control. Referrals created here carry a
 * unique tag and are deleted afterwards; seeded data is never touched.
 */
const TAG = 'e2e-public-wizard';

async function deleteTaggedReferrals() {
  const rows = await prisma.referral.findMany({ where: { personName: { startsWith: TAG } }, select: { id: true } });
  const ids = rows.map((row) => row.id);
  if (!ids.length) return;
  await prisma.referralStatusHistory.deleteMany({ where: { referralId: { in: ids } } });
  await prisma.referralAssignment.deleteMany({ where: { referralId: { in: ids } } });
  await prisma.referralNote.deleteMany({ where: { referralId: { in: ids } } });
  await prisma.referralRisk.deleteMany({ where: { referralId: { in: ids } } });
  await prisma.referralDocument.deleteMany({ where: { referralId: { in: ids } } });
  await prisma.referral.deleteMany({ where: { id: { in: ids } } });
}

test.afterAll(async () => { await deleteTaggedReferrals(); });

test('cookie banner offers equal choices, remembers a rejection, and can be reopened', async ({ page, context }) => {
  await page.goto('/');
  const banner = page.getByRole('region', { name: 'Cookie choices' });
  await expect(banner).toBeVisible();
  await expect(banner.getByRole('button', { name: 'Accept all' })).toBeVisible();
  await banner.getByRole('button', { name: 'Reject non-essential' }).click();
  await expect(banner).toBeHidden();

  const cookie = (await context.cookies()).find((item) => item.name === 'sn_consent');
  expect(cookie).toBeDefined();
  const stored = JSON.parse(decodeURIComponent(cookie!.value));
  expect(stored).toMatchObject({ version: 1, preferences: false, analytics: false });

  await page.reload();
  await expect(page.getByRole('region', { name: 'Cookie choices' })).toBeHidden();

  const dialog = page.getByRole('dialog', { name: 'Cookie settings' });
  // The footer control only works once the page is hydrated, so retry the click until it does.
  await expect(async () => {
    await page.getByRole('contentinfo').getByRole('button', { name: 'Cookie settings' }).click();
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 20_000 });
  await expect(dialog.getByText('Always on')).toBeVisible();
  await dialog.getByRole('button', { name: 'Accept all' }).click();
  const updated = JSON.parse(decodeURIComponent((await context.cookies()).find((item) => item.name === 'sn_consent')!.value));
  expect(updated).toMatchObject({ preferences: true, analytics: true });
});

test('quick exit is always available on public pages', async ({ page }) => {
  for (const path of ['/', '/referrals', '/contact']) {
    await page.goto(path);
    await expect(page.getByRole('button', { name: /Quick exit/ })).toBeVisible();
  }
});

test('the guided referral form checks each step, shows a review, and submits', async ({ page, context }) => {
  // Decide on cookies first so the banner is not part of this journey.
  await context.addCookies([{ name: 'sn_consent', value: encodeURIComponent(JSON.stringify({ version: 1, decidedAt: new Date().toISOString(), preferences: false, analytics: false })), url: 'http://localhost' }]);
  await page.goto('/referrals');
  await waitForHydratedForm(page, '#referrerName');

  // Continue on an empty first step must not advance.
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'About you', level: 3 })).toBeVisible();

  await page.getByLabel('Your name').fill(`${TAG} referrer`);
  await page.getByLabel('Your email').fill('wizard-fixture@example.test');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'The person being referred', level: 3 })).toBeVisible();
  await page.getByLabel('Name or permitted anonymous identifier').fill(`${TAG} person`);
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Their situation and needs', level: 3 })).toBeVisible();
  const service = page.getByLabel('Requested service');
  const firstService = await service.locator('option:not([value=""])').first().getAttribute('value');
  await service.selectOption(firstService!);
  await page.getByLabel('Current location or housing situation').fill('Temporary accommodation');
  await page.getByLabel('What is happening now?').fill('Housing has broken down and a safe place is needed.');
  await page.getByLabel('Support needs').fill('Tenancy support and a stable home.');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Review and send', level: 3 })).toBeVisible();
  await expect(page.getByText(`${TAG} person`)).toBeVisible();
  await expect(page.getByText('wizard-fixture@example.test')).toBeVisible();

  // Submitting without consent is refused in place.
  await page.getByRole('button', { name: 'Submit referral' }).click();
  await expect(page).toHaveURL(/\/referrals$/);

  await page.getByLabel(/has consented to this referral/).check();
  await page.getByLabel(/I have read the/).check();
  const response = page.waitForResponse((candidate) => candidate.url().endsWith('/api/referrals') && candidate.request().method() === 'POST');
  await page.getByRole('button', { name: 'Submit referral' }).click();
  expect((await response).status()).toBe(200);
  await expect(page).toHaveURL(/\/referral-success\?reference=SN-/);

  const saved = await prisma.referral.findFirst({ where: { personName: `${TAG} person` } });
  expect(saved?.referrerEmail).toBe('wizard-fixture@example.test');
  expect(saved?.status).toBe('NEW');
});
