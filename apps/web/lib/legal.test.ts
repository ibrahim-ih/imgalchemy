import { describe, expect, it } from 'vitest';

import { LOCALE_CODES } from '@/i18n/config.ts';
import { LEGAL, PENDING, pendingFields } from '@/lib/legal.ts';

import { fillTokens, legalContent } from '@/content/legal/index.ts';
import type { LegalDoc } from '@/content/legal/types.ts';

const TOKENS = new Set(['email', 'ttl', 'maxMb', 'quota', 'updated']);
const text = (doc: LegalDoc) =>
  [
    doc.intro,
    ...doc.sections.flatMap((s) => s.body.flatMap((b) => (typeof b === 'string' ? [b] : b.list))),
  ].join('\n');

describe.each(LOCALE_CODES)('legal pages in %s', (locale) => {
  const { privacy, terms } = legalContent(locale);
  const en = legalContent('en');

  it('follow the English structure', () => {
    for (const [doc, ref] of [
      [privacy, en.privacy],
      [terms, en.terms],
    ] as const) {
      expect(doc.sections.map((s) => s.processors ?? false)).toEqual(
        ref.sections.map((s) => s.processors ?? false),
      );
      expect(`${doc.title} | ImgAlchemy`.length).toBeLessThanOrEqual(60);
      expect(doc.description.length).toBeLessThanOrEqual(155);
    }
  });

  it('state every fact the privacy policy must cover (spec §11)', () => {
    const p = text(privacy);
    for (const token of ['{ttl}', '{quota}', '{email}', '{updated}']) expect(p).toContain(token);
    expect(p).toContain('NEXT_LOCALE');
    expect(privacy.sections.some((s) => s.processors)).toBe(true);
    const t = text(terms);
    for (const token of ['{maxMb}', '{quota}', '{ttl}', '{email}', 'MIT'])
      expect(t).toContain(token);
  });

  it('only use known tokens', () => {
    for (const doc of [privacy, terms]) {
      const used = [...text(doc).matchAll(/\{(\w+)\}/g)].map(([, key]) => key);
      expect(used.filter((key) => !TOKENS.has(key ?? ''))).toEqual([]);
    }
  });
});

describe('legal facts', () => {
  it('fill the tokens from lib/legal.ts', () => {
    expect(fillTokens('{ttl} min, {maxMb} MB, {quota}/day, {updated}', '?', '2 Dec')).toBe(
      `${LEGAL.fileTtlMinutes} min, ${LEGAL.maxFileMb} MB, ${LEGAL.freeDailyConversions}/day, 2 Dec`,
    );
    expect(fillTokens('{email}', '[pending]', '')).toBe(
      LEGAL.email === PENDING ? '[pending]' : LEGAL.email,
    );
  });

  it('match the API limits', async () => {
    const { loadEnv } = await import('../../api/src/env.ts');
    const env = loadEnv({ NODE_ENV: 'test' });
    expect(LEGAL.fileTtlMinutes * 60).toBe(env.FILE_TTL_SECONDS);
    expect(LEGAL.maxFileMb).toBe(env.MAX_FILE_SIZE_MB);
    expect(LEGAL.freeDailyConversions).toBe(env.FREE_DAILY_QUOTA);
  });

  it('list what is still to be filled in before launch', () => {
    // Publisher details and hosts are pending (open decision §23 #3): the launch checklist.
    expect(pendingFields({ a: PENDING, b: [{ c: PENDING }], d: 'ok' })).toEqual(['a', 'b[0].c']);
  });
});
