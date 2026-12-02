import { readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

import { LOGO_SVG } from './brand.ts';

describe('brand', () => {
  it('serves the same logo at /icon.svg and in the Open Graph images', async () => {
    const file = await readFile(new URL('../app/icon.svg', import.meta.url), 'utf8');
    expect(file.trim()).toBe(LOGO_SVG);
  });

  it('keeps the SVG lean: no metadata, no comments, no editor attributes', () => {
    expect(LOGO_SVG.length).toBeLessThan(1000);
    expect(LOGO_SVG).not.toMatch(/<!--|<metadata|inkscape|sodipodi|<title|xmlns:xlink/);
  });
});
