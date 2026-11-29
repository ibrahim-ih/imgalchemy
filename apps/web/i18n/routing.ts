import { defineRouting } from 'next-intl/routing';

import { DEFAULT_LOCALE, LOCALE_CODES } from './config.ts';

export const routing = defineRouting({
  locales: LOCALE_CODES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'as-needed',
  // Detection and the NEXT_LOCALE cookie are handled by proxy.ts (section 14.3 rules).
  localeDetection: false,
  localeCookie: false,
  // hreflang lives in the page <head> and the sitemap (step 12), not in Link headers.
  alternateLinks: false,
});
