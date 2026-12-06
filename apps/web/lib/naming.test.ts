import { describe, expect, it } from 'vitest';

import {
  DEFAULT_RENAME_PATTERN,
  baseName,
  cleanPattern,
  renderName,
  sizeChange,
  uniqueNames,
  zipName,
} from './naming.ts';

const render = (pattern: string, name: string, ext = 'webp', n = 1) =>
  renderName(pattern, { name, ext, n });

describe('renderName', () => {
  it('swaps the extension with the default pattern', () => {
    expect(DEFAULT_RENAME_PATTERN).toBe('{name}.{ext}');
    expect(render('{name}.{ext}', 'IMG_0001.HEIC', 'jpg')).toBe('IMG_0001.jpg');
    expect(render('{name}.{ext}', 'archive.tar.png')).toBe('archive.tar.webp');
    expect(render('{name}.{ext}', 'noext', 'avif')).toBe('noext.avif');
  });

  it('fills every token', () => {
    expect(render('{name}-{n}-small.{ext}', 'cat.png', 'webp', 7)).toBe('cat-7-small.webp');
    expect(render('{n}_{name}_{n}.{ext}', 'a.png', 'jpg', 2)).toBe('2_a_2.jpg');
  });

  it('always keeps the output extension', () => {
    expect(render('{name}', 'cat.png')).toBe('cat.webp');
    expect(render('{name}.png', 'cat.png')).toBe('cat.png.webp');
    expect(render('holiday', 'cat.png', 'jpg')).toBe('holiday.jpg');
  });

  it('removes unsafe characters and hidden-file dots', () => {
    expect(render('../{name}:<x>|?*.{ext}', 'cat.png')).toBe('-cat--x----.webp');
    expect(render('{name}.{ext}', '.hidden')).toBe('hidden.webp');
    expect(render('{name}\u0000\u001f.{ext}', 'a.png')).toBe('a--.webp');
  });

  it('never returns an empty or reserved name', () => {
    expect(render('...', 'x.png', 'webp', 3)).toBe('image-3.webp');
    expect(render('CON', 'x.png', 'png', 2)).toBe('CON-2.png');
  });

  it('keeps names to a safe length', () => {
    const name = render('{name}.{ext}', `${'a'.repeat(400)}.png`);
    expect(name.length).toBeLessThanOrEqual(180);
    expect(name.endsWith('.webp')).toBe(true);
  });

  it('keeps non-Latin names', () => {
    expect(render('{name}.{ext}', 'صورة العائلة.heic', 'jpg')).toBe('صورة العائلة.jpg');
    expect(render('{name}.{ext}', 'été 2026.png')).toBe('été 2026.webp');
  });
});

describe('cleanPattern', () => {
  it('trims, bounds and falls back to the default', () => {
    expect(cleanPattern('  {name}-x.{ext} ')).toBe('{name}-x.{ext}');
    expect(cleanPattern('   ')).toBe(DEFAULT_RENAME_PATTERN);
    expect(cleanPattern(42)).toBe(DEFAULT_RENAME_PATTERN);
    expect(cleanPattern('x'.repeat(500))).toHaveLength(100);
  });
});

describe('uniqueNames', () => {
  it('adds -1, -2… to duplicates, ignoring case', () => {
    expect(uniqueNames(['a.webp', 'a.webp', 'A.webp', 'b.webp', 'a-1.webp'])).toEqual([
      'a.webp',
      'a-1.webp',
      'A-2.webp',
      'b.webp',
      'a-1-1.webp',
    ]);
  });

  it('handles names without extension', () => {
    expect(uniqueNames(['x', 'x'])).toEqual(['x', 'x-1']);
  });
});

describe('helpers', () => {
  it('computes the size change', () => {
    expect(sizeChange(1000, 400)).toBe(-60);
    expect(sizeChange(1000, 1250)).toBe(25);
    expect(sizeChange(1000, 1000)).toBe(0);
    expect(sizeChange(0, 10)).toBe(0);
  });

  it('strips one extension', () => {
    expect(baseName('a.b.c')).toBe('a.b');
    expect(baseName('.env')).toBe('.env');
  });

  it('dates the ZIP', () => {
    expect(zipName(new Date(2026, 10, 30, 23, 59))).toBe('imgalchemy-2026-11-30.zip');
    expect(zipName(new Date(2026, 0, 2), 'pdf')).toBe('imgalchemy-2026-01-02.pdf');
  });
});
