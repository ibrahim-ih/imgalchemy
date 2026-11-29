import type { Metadata } from 'next';

import { DEFAULT_LOCALE, LOCALE_CODES, type Locale } from '@/i18n/config.ts';

/** `/fr` + `/formats` → `/fr/formats`; English has no prefix. */
export function localizedPath(locale: Locale, path: string): string {
  const clean = path === '/' ? '' : path;
  return locale === DEFAULT_LOCALE ? clean || '/' : `/${locale}${clean}`;
}

/** Self-referencing canonical + hreflang for every locale + x-default (section 12.2). */
export function alternatesFor(locale: Locale, path: string): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const code of LOCALE_CODES) languages[code] = localizedPath(code, path);
  languages['x-default'] = localizedPath(DEFAULT_LOCALE, path);
  return { canonical: localizedPath(locale, path), languages };
}
