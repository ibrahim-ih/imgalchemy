import { describe, expect, it } from 'vitest';

import { LOCALE_CODES } from '@/i18n/config.ts';

import { forMode, rawSeoContent } from './content.ts';
import { HUB_FORMATS, isLiveHub } from './pairs.ts';

/** The word "server" in each language: the home page and the live hubs promise device-only work. */
const SERVER_WORD: Record<(typeof LOCALE_CODES)[number], RegExp> = {
  en: /server/i,
  fr: /serveur/i,
  es: /servidor/i,
  de: /server/i,
  pt: /servidor/i,
  ar: /خادم/,
};

const sentences = (text: string) =>
  text.split(/[.!?؟。](?:\s|$)/).filter((x) => x.trim().length > 3).length;

/** Hubs a v1 build (cloud off) serves: these carry a FAQ. */
const V1_HUBS = HUB_FORMATS.filter((f) => isLiveHub(f, false));

describe.each(LOCALE_CODES)('home and hub FAQs in %s', (locale) => {
  const content = forMode(rawSeoContent(locale), false);

  it('gives the home page an answer-first paragraph and 4–6 questions', () => {
    const { home } = content;
    expect(sentences(home.answer)).toBeLessThanOrEqual(2);
    expect(home.faq.length).toBeGreaterThanOrEqual(4);
    expect(home.faq.length).toBeLessThanOrEqual(6);
  });

  it('gives every live hub 4–6 questions', () => {
    for (const id of V1_HUBS) {
      const faq = content.hubs[id]?.faq ?? [];
      expect(faq.length, id).toBeGreaterThanOrEqual(4);
      expect(faq.length, id).toBeLessThanOrEqual(6);
    }
  });

  it('phrases every question as a question, with short answers', () => {
    const faqs = [content.home.faq, ...Object.values(content.hubs).map((h) => h?.faq ?? [])];
    for (const { q, a } of faqs.flat()) {
      expect(q, q).toMatch(/[?？؟]$/);
      expect(sentences(a), a).toBeLessThanOrEqual(2);
    }
  });

  it('never mentions our server on the home page or a live hub', () => {
    const text = [
      content.home.answer,
      ...content.home.faq.flatMap(({ q, a }) => [q, a]),
      ...V1_HUBS.flatMap((id) => (content.hubs[id]?.faq ?? []).flatMap(({ q, a }) => [q, a])),
    ].join(' ');
    expect(text).not.toMatch(SERVER_WORD[locale]);
  });

  it('never repeats a question or an answer of another page', () => {
    const texts = [
      ...Object.values(content.pairs).flatMap((p) => p?.faq ?? []),
      ...Object.values(content.hubs).flatMap((h) => h?.faq ?? []),
      ...content.home.faq,
    ].flatMap(({ q, a }) => [q, a]);
    const keys = texts.map((t) => t.toLowerCase().replace(/\s+/g, ' ').trim());
    const repeated = keys.filter((k, i) => keys.indexOf(k) !== i);
    expect(repeated).toEqual([]);
  });
});
