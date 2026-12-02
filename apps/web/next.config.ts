import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import { originOf, securityHeaders } from './lib/security.ts';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Workspace packages ship TypeScript source.
  transpilePackages: ['@imgalchemy/formats'],
  async headers() {
    const env = (process.env.NEXT_PUBLIC_ENV ?? 'development') as
      'development' | 'staging' | 'production';
    // v1 (cloud off): the browser never talks to the conversion API, so the CSP doesn't allow it.
    const api =
      process.env.NEXT_PUBLIC_CLOUD_ENABLED === 'true'
        ? originOf(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/v1')
        : null;
    const headers = securityHeaders({
      env,
      dev: process.env.NODE_ENV === 'development',
      connect: [
        api,
        // Spec §15 and §19.4: analytics and error reports, when configured.
        originOf(process.env.NEXT_PUBLIC_ANALYTICS_HOST),
        // A DSN's origin is its ingest host (the key before @ is not part of it).
        originOf(process.env.NEXT_PUBLIC_SENTRY_DSN),
      ].filter((origin): origin is string => origin !== null),
    });
    // Spec §12.2: staging and previews are never indexed (robots.txt and meta robots too).
    if (env !== 'production') headers.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow' });
    return [{ source: '/:path*', headers }];
  },
};

export default withNextIntl(nextConfig);
