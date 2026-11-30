import type { FormatId } from '@imgalchemy/formats';

import ar from '@/content/seo/ar.ts';
import de from '@/content/seo/de.ts';
import en from '@/content/seo/en.ts';
import es from '@/content/seo/es.ts';
import fr from '@/content/seo/fr.ts';
import pt from '@/content/seo/pt.ts';
import type { Locale } from '@/i18n/config.ts';

import type { PairSlug } from './pairs.ts';

/**
 * Written content of the SEO pages, per language (apps/web/content/seo/<locale>.ts). Only server
 * components read it: none of it ships to the browser as JavaScript. A page exists in a language
 * only when its content does (never English text under /fr).
 */
export interface PairContent {
  /** ≤ 60 characters (spec §12.1). */
  title: string;
  /** ≤ 155 characters. */
  description: string;
  /** Answer-first paragraph: 1–2 sentences (spec §13.3). */
  answer: string;
  /** Explainer: what the formats are, why convert. 150–300 words, unique. */
  explainer: string[];
  /** 4–6 questions phrased like real searches. */
  faq: Array<{ q: string; a: string }>;
  /** Last content update, ISO date. */
  updated: string;
}

export interface FormatContent {
  title: string;
  description: string;
  /** Answer-first: what the format is, in one or two sentences. */
  answer: string;
  /** Guide: history, strengths, limits, when to use it. */
  body: string[];
  /** Comparison table cells. */
  support: string;
  size: string;
  updated: string;
}

export interface HubContent {
  title: string;
  description: string;
  answer: string;
  updated: string;
}

export interface SeoContent {
  pairs: Partial<Record<PairSlug, PairContent>>;
  formats: Partial<Record<FormatId, FormatContent>>;
  hubs: Partial<Record<FormatId, HubContent>>;
}

/**
 * Static imports: this module is only used by server components, so nothing here reaches the
 * browser, and the build can prerender every page from it.
 */
const CONTENT: Record<Locale, SeoContent> = {
  en,
  fr,
  es,
  de,
  pt,
  ar,
};

export async function seoContent(locale: Locale): Promise<SeoContent> {
  return CONTENT[locale];
}

/** Languages in which a page exists (its content is written), for hreflang and the sitemap. */
export async function localesWith(pick: (content: SeoContent) => unknown): Promise<Locale[]> {
  const codes = Object.keys(CONTENT) as Locale[];
  const present = await Promise.all(
    codes.map(async (code) => Boolean(pick(await seoContent(code)))),
  );
  return codes.filter((_, i) => present[i]);
}

/** "30 November 2026", in the page's language. */
export function formatDate(iso: string, intlLocale: string): string {
  return new Intl.DateTimeFormat(intlLocale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}
