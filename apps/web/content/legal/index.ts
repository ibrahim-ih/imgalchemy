import type { Locale } from '@/i18n/config.ts';
import { LEGAL, PENDING } from '@/lib/legal.ts';

import ar from './ar.ts';
import de from './de.ts';
import en from './en.ts';
import es from './es.ts';
import fr from './fr.ts';
import pt from './pt.ts';
import type { LegalContent } from './types.ts';

/** Legal pages per language. Server components only: none of it ships as JavaScript. */
const CONTENT: Record<Locale, LegalContent> = { en, fr, es, de, pt, ar };

export function legalContent(locale: Locale): LegalContent {
  return CONTENT[locale];
}

/**
 * Fills the {tokens} of a legal text from lib/legal.ts. A value still PENDING shows as `pending`
 * (the localized "to be completed").
 */
export function fillTokens(text: string, pending: string, date: string): string {
  const show = (value: string) => (value === PENDING ? pending : value);
  const values: Record<string, string> = {
    email: show(LEGAL.email),
    ttl: String(LEGAL.fileTtlMinutes),
    maxMb: String(LEGAL.maxFileMb),
    quota: String(LEGAL.freeDailyConversions),
    updated: date,
  };
  return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
