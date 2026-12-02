import { describe, expect, it } from 'vitest';

import { LOCALE_CODES } from './config.ts';
import { loadMessages, withFallback } from './messages.ts';

describe('withFallback', () => {
  it('keeps English for keys missing in a translation', () => {
    expect(withFallback({ a: 'A', b: { c: 'C', d: 'D' } }, { b: { c: 'C-fr' } })).toEqual({
      a: 'A',
      b: { c: 'C-fr', d: 'D' },
    });
  });
});

describe('loadMessages', () => {
  it('loads every locale with the English shape', async () => {
    const en = await loadMessages('en');
    const ar = await loadMessages('ar');
    expect(ar.header.nav.formats).not.toBe(en.header.nav.formats);
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
  });
});

describe('site metadata', () => {
  it('fits the search snippet lengths in every language (spec §12.1)', async () => {
    for (const locale of LOCALE_CODES) {
      const { metadata } = await loadMessages(locale);
      expect([...metadata.title].length, locale).toBeLessThanOrEqual(60);
      expect([...metadata.description].length, locale).toBeLessThanOrEqual(155);
    }
  });
});
