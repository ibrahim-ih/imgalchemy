/**
 * HTTP security headers for every response of the web app (spec §11), set in next.config.ts.
 *
 * The pages are static (spec §12.2), so per-request nonces are not an option, and Next.js writes
 * its RSC payload into inline <script> tags: script-src keeps 'unsafe-inline' for those. Everything
 * else is locked down: scripts only from our origin (no third-party script host at all), no
 * plugins, no <base> injection, no framing, forms only to ourselves, and network requests only to
 * our own origins. 'wasm-unsafe-eval' is required by the codecs (WebAssembly), 'unsafe-eval' only
 * by the development server.
 */
export interface SecurityOptions {
  /** NEXT_PUBLIC_ENV: HSTS and upgrade-insecure-requests only make sense on the HTTPS deploys. */
  env: 'development' | 'staging' | 'production';
  /** `next dev` (NODE_ENV=development) needs 'unsafe-eval' for React's debugging tools. */
  dev: boolean;
  /** Extra origins the browser may call: the conversion API, analytics, error reporting. */
  connect: readonly string[];
}

/** Origin of a URL ("https://api.example.com"), or null for an empty or invalid value. */
export function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export function contentSecurityPolicy({ env, dev, connect }: SecurityOptions): string {
  const https = env !== 'development';
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      "'wasm-unsafe-eval'",
      ...(dev ? ["'unsafe-eval'"] : []),
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    // Previews and results are blob: URLs; next/og and tiny icons may be data: URLs.
    'img-src': ["'self'", 'blob:', 'data:'],
    'font-src': ["'self'"],
    'connect-src': ["'self'", 'blob:', 'data:', ...new Set(connect)],
    // The codec workers are bundled files on our origin.
    'worker-src': ["'self'", 'blob:'],
    'manifest-src': ["'self'"],
    'media-src': ["'self'", 'blob:'],
    'object-src': ["'none'"],
    'frame-src': ["'none'"],
    'base-uri': ["'none'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  };
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(' ')}`);
  if (https) policy.push('upgrade-insecure-requests');
  return policy.join('; ');
}

/** The headers sent with every page and asset. */
export function securityHeaders(options: SecurityOptions): Array<{ key: string; value: string }> {
  const headers = [
    { key: 'Content-Security-Policy', value: contentSecurityPolicy(options) },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    {
      key: 'Permissions-Policy',
      value: [
        'accelerometer=()',
        'autoplay=()',
        'camera=()',
        'display-capture=()',
        'geolocation=()',
        'gyroscope=()',
        'magnetometer=()',
        'microphone=()',
        'payment=()',
        'usb=()',
        'browsing-topics=()',
      ].join(', '),
    },
  ];
  // Only over HTTPS: browsers ignore it on plain HTTP, and it must never pin localhost.
  if (options.env !== 'development') {
    headers.push({
      key: 'Strict-Transport-Security',
      value: 'max-age=63072000; includeSubDomains',
    });
  }
  return headers;
}
