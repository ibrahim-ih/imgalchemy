import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  '/',
  '/formats',
  '/fr',
  '/ar',
  '/ar/formats',
  '/de/nope',
  '/heic-to-jpg',
  '/convert/webp',
  '/formats/raw',
  '/ar/raw-to-jpg',
  '/de/convert/avif',
  '/privacy',
  '/ar/terms',
  '/fr/legal',
  '/contact',
  '/ar/contact',
];

for (const path of pages) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${path} has no accessibility violations (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`),
      ).toEqual([]);
    });
  }
}

test('keyboard users can skip to the content and open the language menu', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  const summary = page.getByRole('banner').getByLabel(/Language: English/);
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Français' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Français' })).toBeHidden();
  await expect(summary).toBeFocused();
});

test('the queue and the rejected-files notice have no accessibility violations', async ({
  page,
}) => {
  await page.goto('/ar');
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
  );
  await page.getByTestId('file-input').setInputFiles([
    { name: 'pixel.png', mimeType: 'image/png', buffer: png },
    { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') },
  ]);
  await expect(page.getByRole('img', { name: 'pixel.png' })).toBeVisible();
  // Settings panel open (RTL), with every kind of control: range, switch, color.
  await page.getByLabel('التحويل إلى').selectOption('jpg');
  await page.getByRole('button', { name: /^الإعدادات/ }).click();
  await expect(page.getByRole('heading', { name: 'إعدادات JPEG' })).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`),
  ).toEqual([]);
});
