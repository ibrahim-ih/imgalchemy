import { type Page, expect, test } from '@playwright/test';

/** PNGs with noisy content (so encoders have real work), encoded by the browser itself. */
async function makePngs(page: Page, count: number, w: number, h: number) {
  const list = await page.evaluate(
    async ({ count, w, h }) => {
      const out: number[][] = [];
      for (let n = 0; n < count; n++) {
        const canvas = new OffscreenCanvas(w, h);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no 2d context');
        const img = ctx.createImageData(w, h);
        for (let i = 0; i < img.data.length; i += 4) {
          img.data[i] = (i * 7 + n * 13) % 256;
          img.data[i + 1] = Math.floor(Math.random() * 256);
          img.data[i + 2] = (i >> 6) % 256;
          img.data[i + 3] = i % 3 === 0 ? 128 : 255;
        }
        ctx.putImageData(img, 0, 0);
        const blob = await canvas.convertToBlob({ type: 'image/png' });
        out.push([...new Uint8Array(await blob.arrayBuffer())]);
      }
      return out;
    },
    { count, w, h },
  );
  return list.map((bytes, i) => ({
    name: `photo-${i + 1}.png`,
    mimeType: 'image/png',
    buffer: Buffer.from(bytes),
  }));
}

/** Records the longest gap between animation frames: a frozen UI shows up as a long gap. */
async function startJankProbe(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __maxGap: number; __probe: boolean };
    w.__maxGap = 0;
    w.__probe = true;
    let last = performance.now();
    const tick = (now: number) => {
      w.__maxGap = Math.max(w.__maxGap, now - last);
      last = now;
      if (w.__probe) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

const stopJankProbe = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { __maxGap: number; __probe: boolean };
    w.__probe = false;
    return w.__maxGap;
  });

/** First bytes of every converted file, read back from its download link. */
const outputHeads = (page: Page) =>
  page.evaluate(async () => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('a[download]')];
    return Promise.all(
      links.map(async (a) => ({
        name: a.download,
        head: [...new Uint8Array(await (await fetch(a.href)).arrayBuffer()).slice(0, 12)],
      })),
    );
  });

const ascii = (bytes: number[], from: number, to: number) =>
  String.fromCharCode(...bytes.slice(from, to));

const SIGNATURES = {
  webp: (b: number[]) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP',
  jpg: (b: number[]) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  avif: (b: number[]) => ascii(b, 4, 8) === 'ftyp',
};

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

for (const [target, label, count] of [
  ['webp', 'WebP', 50],
  ['jpg', 'JPEG', 50],
  ['avif', 'AVIF', 50],
] as const) {
  test(`converts ${count} PNGs to ${label} without freezing the page`, async ({ page }) => {
    test.slow();
    await page.getByTestId('file-input').setInputFiles(await makePngs(page, count, 320, 240));
    await expect(page.getByRole('heading', { name: `${count} files` })).toBeVisible();

    await page.getByLabel('Convert to').selectOption(target);
    await startJankProbe(page);
    await page.getByRole('button', { name: `Convert ${count} files` }).click();
    await expect(page.getByRole('button', { name: 'All converted' })).toBeVisible({
      timeout: 120_000,
    });
    const maxGap = await stopJankProbe(page);
    // The work runs in workers: the page keeps painting (a frozen UI would stall for seconds).
    expect(maxGap).toBeLessThan(1000);

    await expect(page.getByText(`Converted to ${label}`)).toHaveCount(count);
    const outputs = await outputHeads(page);
    expect(outputs).toHaveLength(count);
    for (const { name, head } of outputs) {
      expect(name).toMatch(new RegExp(`^photo-\\d+\\.${target}$`));
      expect(SIGNATURES[target](head), name).toBe(true);
    }
  });
}

test('remembers the last format and can cancel a batch', async ({ page }) => {
  await page.getByTestId('file-input').setInputFiles(await makePngs(page, 12, 320, 240));
  await page.getByLabel('Convert to').selectOption('avif');
  await page.getByRole('button', { name: 'Convert 12 files' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('button', { name: /^Convert \d+ files?$/ })).toBeEnabled();
  await expect(page.getByText('Converting…')).toHaveCount(0);

  await page.reload();
  await page.getByTestId('file-input').setInputFiles(await makePngs(page, 1, 32, 32));
  await expect(page.getByLabel('Convert to')).toHaveValue('avif');
});

test('explains formats whose converter is not available yet', async ({ page }) => {
  await page.getByTestId('file-input').setInputFiles({
    name: 'scan.tif',
    mimeType: 'image/tiff',
    buffer: Buffer.from([0x49, 0x49, 0x2a, 0, 8, 0, 0, 0, 0, 0]),
  });
  await page.getByRole('button', { name: 'Convert 1 file' }).click();
  await expect(page.getByText('Converting from TIFF is coming soon.')).toBeVisible();
});

test('reports a damaged file', async ({ page }) => {
  const [png] = await makePngs(page, 1, 64, 64);
  if (!png) throw new Error('no fixture');
  await page.getByTestId('file-input').setInputFiles({
    ...png,
    name: 'broken.png',
    buffer: png.buffer.subarray(0, 60),
  });
  await page.getByRole('button', { name: 'Convert 1 file' }).click();
  await expect(page.getByText("This file seems damaged and couldn't be read.")).toBeVisible();
});
