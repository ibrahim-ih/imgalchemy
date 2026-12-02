import { describe, expect, it } from 'vitest';

import { LOCALE_CODES } from '@/i18n/config.ts';

import { alternatesFor } from '../alternates.ts';
import { seoContent } from './content.ts';
import {
  breadcrumbs,
  faqPage,
  howTo,
  organization,
  serializeJsonLd,
  webApplication,
} from './jsonld.ts';
import { HUB_FORMATS, PAIRS, PAIR_SLUGS, findPair, relatedPairs, whereFor } from './pairs.ts';
import { sitemapEntries, sitemapPages } from './sitemap.ts';

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
/** Full <title>: the layout adds " | ImgAlchemy". */
const fullTitle = (title: string) => `${title} | ImgAlchemy`;

const heicToJpg = () => {
  const pair = findPair('heic-to-jpg');
  if (!pair) throw new Error('heic-to-jpg missing');
  return pair;
};

describe('pairs', () => {
  it('parses the priority pairs, slug aliases included', () => {
    expect(PAIRS).toHaveLength(27);
    expect(findPair('nef-to-jpg')).toMatchObject({
      from: 'raw',
      to: 'jpg',
      fromLabel: 'NEF',
      toLabel: 'JPG',
    });
    expect(findPair('jfif-to-jpg')).toMatchObject({ from: 'jpg', fromLabel: 'JFIF' });
    expect(findPair('webp-to-png')).toMatchObject({ fromLabel: 'WebP', toLabel: 'PNG' });
    expect(findPair('jxl-to-jpg')).toMatchObject({ fromLabel: 'JPEG XL' });
    expect(findPair('jpg-to-pdf')).toBeNull();
    expect(findPair('nope')).toBeNull();
  });

  it('knows where each pair is converted (badge and HowTo step)', () => {
    expect(whereFor('png', 'webp')).toBe('device');
    expect(whereFor('heic', 'jpg')).toBe('safari');
    expect(whereFor('raw', 'jpg')).toBe('cloud');
    expect(whereFor('psd', 'png')).toBe('cloud');
    expect(whereFor('jpg', 'jxl')).toBe('cloud');
    expect(whereFor('jxl', 'jpg')).toBe('device');
    expect(whereFor('svg', 'png')).toBe('device');
  });

  it('links related pairs that share a format', () => {
    const related = relatedPairs(heicToJpg());
    expect(related.length).toBeGreaterThan(0);
    expect(related.every((p) => p.from === 'heic' || p.to === 'jpg')).toBe(true);
    expect(related.map((p) => p.slug)).not.toContain('heic-to-jpg');
  });

  it('has hubs only for outputs we write', () => {
    expect(HUB_FORMATS).toEqual(['jpg', 'png', 'webp', 'avif', 'gif', 'jxl', 'ico']);
  });
});

/** "Nothing is uploaded" promises, per language: never allowed on a pair that uses the server. */
const NO_UPLOAD: Record<(typeof LOCALE_CODES)[number], RegExp> = {
  en: /never leave your device|no upload|without upload/,
  fr: /ne quittent jamais votre appareil|sans envoi|sans téléversement|aucun envoi/,
  es: /nunca salen de tu dispositivo|sin subir|sin envío|sin enviar/,
  de: /verlassen nie dein gerät|ohne upload|ohne hochladen/,
  pt: /nunca saem do seu dispositivo|sem upload|sem enviar|sem envio/,
  ar: /لا تغادر جهازك|دون رفع|بدون رفع/,
};

/** Spec §12.1 and §13.3 rules for every page written, in every language. */
describe.each(LOCALE_CODES)('content in %s', (locale) => {
  it('respects the page template limits', async () => {
    const { pairs, formats, hubs } = await seoContent(locale);
    // Every violation at once, so a writer fixes them in one pass.
    const problems: string[] = [];
    const check = (ok: boolean, message: string) => ok || problems.push(message);
    for (const [slug, page] of Object.entries(pairs)) {
      check((PAIR_SLUGS as readonly string[]).includes(slug), `${slug}: not a priority pair`);
      check(
        fullTitle(page.title).length <= 60,
        `${slug}: title ${fullTitle(page.title).length} > 60`,
      );
      check(
        page.description.length <= 155,
        `${slug}: description ${page.description.length} > 155`,
      );
      const sentences = page.answer.split(/[.!?؟。](?:\s|$)/).filter((x) => x.trim().length > 3);
      check(sentences.length <= 2, `${slug}: answer has ${sentences.length} sentences`);
      const explainer = words(page.explainer.join(' '));
      check(explainer >= 150 && explainer <= 300, `${slug}: explainer ${explainer} words`);
      check(page.faq.length >= 4 && page.faq.length <= 6, `${slug}: ${page.faq.length} questions`);
      for (const { q } of page.faq) check(/[?？؟]$/.test(q), `${slug}: "${q}" is not a question`);
      check(/^\d{4}-\d{2}-\d{2}$/.test(page.updated), `${slug}: bad date`);
    }
    for (const [id, page] of [...Object.entries(formats), ...Object.entries(hubs)]) {
      check(
        fullTitle(page.title).length <= 60,
        `${id}: title ${fullTitle(page.title).length} > 60`,
      );
      check(page.description.length <= 155, `${id}: description ${page.description.length} > 155`);
    }
    expect(problems).toEqual([]);
  });

  it('never repeats a paragraph or a question across pages', async () => {
    const { pairs, formats } = await seoContent(locale);
    const seen = new Map<string, string>();
    const texts = [
      ...Object.entries(pairs).flatMap(([slug, p]) => [
        ...[p.answer, ...p.explainer].map((t) => [slug, t] as const),
        ...p.faq.flatMap(({ q, a }) => [[slug, q] as const, [slug, a] as const]),
      ]),
      ...Object.entries(formats).flatMap(([id, f]) =>
        [f.answer, ...f.body].map((t) => [id, t] as const),
      ),
    ];
    for (const [page, text] of texts) {
      const key = text.toLowerCase().replace(/\s+/g, ' ').trim();
      expect(seen.get(key), `"${text.slice(0, 60)}…" in ${page}`).toBeUndefined();
      seen.set(key, page);
    }
  });

  it('has the format guides a pair page needs for its comparison table', async () => {
    const { pairs, formats } = await seoContent(locale);
    for (const slug of Object.keys(pairs)) {
      const pair = findPair(slug);
      expect(formats[pair?.from ?? 'jpg'], `${slug}: guide of ${pair?.from}`).toBeDefined();
      expect(formats[pair?.to ?? 'jpg'], `${slug}: guide of ${pair?.to}`).toBeDefined();
    }
  });

  it('never claims "no upload" on a page whose pair uses the server (spec §21)', async () => {
    const { pairs } = await seoContent(locale);
    for (const [slug, page] of Object.entries(pairs)) {
      if (findPair(slug)?.where !== 'cloud') continue;
      const text = [page.answer, page.description, ...page.explainer].join(' ').toLowerCase();
      expect(text, slug).not.toMatch(NO_UPLOAD[locale]);
    }
  });
});

describe.each(LOCALE_CODES)('%s is complete', (locale) => {
  it('covers every pair, hub and format', async () => {
    const { pairs, formats, hubs } = await seoContent(locale);
    expect(Object.keys(pairs).sort()).toEqual([...PAIR_SLUGS].sort());
    expect(Object.keys(hubs).sort()).toEqual([...HUB_FORMATS].sort());
    expect(Object.keys(formats)).toHaveLength(15);
  });
});

describe('JSON-LD', () => {
  it('builds valid Schema.org objects', () => {
    const steps = ['Drop', 'Pick', 'Download'];
    expect(howTo('How to', steps, 'fr', '/heic-to-jpg')).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      inLanguage: 'fr',
      url: 'http://localhost:3000/fr/heic-to-jpg',
      step: [
        { '@type': 'HowToStep', position: 1, text: 'Drop' },
        { '@type': 'HowToStep', position: 2 },
        { '@type': 'HowToStep', position: 3, url: 'http://localhost:3000/fr/heic-to-jpg#step-3' },
      ],
    });
    expect(faqPage([{ q: 'Is it free?', a: 'Yes.' }], 'en')).toMatchObject({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Is it free?',
          acceptedAnswer: { '@type': 'Answer', text: 'Yes.' },
        },
      ],
    });
    expect(
      breadcrumbs('ar', [
        { name: 'Home', path: '/' },
        { name: 'X', path: '/x' },
      ]),
    ).toMatchObject({
      itemListElement: [
        { position: 1, item: 'http://localhost:3000/ar' },
        { position: 2, item: 'http://localhost:3000/ar/x' },
      ],
    });
    expect(webApplication('en', '/', 'ImgAlchemy', 'd')).toMatchObject({
      '@type': 'WebApplication',
      isAccessibleForFree: true,
      offers: { price: '0' },
    });
    expect(organization('d')).toMatchObject({
      '@type': 'Organization',
      sameAs: [expect.stringContaining('github.com')],
    });
  });

  it('can never close the script tag it lives in', () => {
    expect(serializeJsonLd({ text: '</script><script>alert(1)</script>' })).not.toContain(
      '</script>',
    );
  });
});

describe('hreflang and sitemap', () => {
  it('declares only the languages the page exists in, with x-default', () => {
    expect(alternatesFor('en', '/heic-to-jpg', ['en', 'fr'])).toEqual({
      canonical: '/heic-to-jpg',
      languages: { en: '/heic-to-jpg', fr: '/fr/heic-to-jpg', 'x-default': '/heic-to-jpg' },
    });
    expect(alternatesFor('fr', '/', ['fr'])).toEqual({
      canonical: '/fr',
      languages: { fr: '/fr' },
    });
  });

  it('lists every page with lastmod and its alternates', async () => {
    const pages = await sitemapPages();
    const paths = pages.map((p) => p.path);
    expect(paths).toContain('/');
    expect(paths).toContain('/heic-to-jpg');
    expect(paths).toContain('/convert/webp');
    expect(paths).toContain('/formats/heic');
    expect(paths).not.toContain('/jpg-to-pdf');
    const entries = sitemapEntries(pages);
    const home = entries.filter((e) => /^http:\/\/localhost:3000\/(fr|es|de|pt|ar)?$/.test(e.url));
    expect(home).toHaveLength(6);
    expect(home[0]?.alternates.languages).toMatchObject({
      en: 'http://localhost:3000/',
      ar: 'http://localhost:3000/ar',
      'x-default': 'http://localhost:3000/',
    });
    const heic = entries.find((e) => e.url === 'http://localhost:3000/heic-to-jpg');
    expect(heic?.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
