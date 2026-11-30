import createMiddleware from 'next-intl/middleware';
import { type NextRequest, NextResponse } from 'next/server';

import { AUTO_SWITCH_HASH, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from './i18n/config.ts';
import { decideLocale, localeFromPath } from './i18n/detect.ts';
import { routing } from './i18n/routing.ts';

const handleI18n = createMiddleware(routing);

/**
 * Language selection (spec §14.3). Runs before the static pages, which stay fully
 * cacheable: only the redirect responses vary per visitor, and they are never cached.
 */
export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. URL wins: prefixed paths are never redirected to another language.
  if (localeFromPath(pathname)) return handleI18n(request);

  const decision = decideLocale({
    cookie: request.cookies.get(LOCALE_COOKIE)?.value,
    acceptLanguage: request.headers.get('accept-language'),
    userAgent: request.headers.get('user-agent'),
  });

  if (decision.action === 'redirect') {
    const url = request.nextUrl.clone();
    url.pathname = `/${decision.locale}${pathname === '/' ? '' : pathname}`;
    url.search = search;
    url.hash = decision.auto ? AUTO_SWITCH_HASH : '';
    const response = NextResponse.redirect(url, 307);
    response.headers.set('Vary', 'Accept-Language, Cookie');
    response.headers.set('Cache-Control', 'private, no-store');
    if (decision.auto) {
      // Remember the detected language so the redirect happens only once.
      response.cookies.set(LOCALE_COOKIE, decision.locale, {
        maxAge: LOCALE_COOKIE_MAX_AGE,
        path: '/',
        sameSite: 'lax',
      });
    }
    return response;
  }

  return handleI18n(request);
}

export const config = {
  // Pages only: no API routes, Next.js internals or files with an extension.
  // Not for files (.*\..*), framework paths, or the Open Graph images (/og/<pair>).
  matcher: ['/((?!api|_next|_vercel|og/|.*\\..*).*)'],
};
