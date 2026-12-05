import { z } from 'zod';

// No eval: Zod's JIT probes `new Function`, which the content security policy forbids (spec §11).
z.config({ jitless: true });

/** Public env vars, inlined at build time (spec §16). Validated once here. */
const PublicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default('http://localhost:3000'),
  NEXT_PUBLIC_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  /** Conversion API, for the formats the browser can't convert (spec §9). */
  NEXT_PUBLIC_API_URL: z.url().default('http://localhost:4000/v1'),
  /** The cloud path (lib/flags.ts): off in v1, conversions on the device only. */
  NEXT_PUBLIC_CLOUD_ENABLED: z.enum(['true', 'false']).default('false'),
  /** Google Analytics 4 measurement ID (G-…), loaded only after consent; off when empty. */
  NEXT_PUBLIC_GA_ID: z.union([z.string().regex(/^G-[A-Z0-9]{4,}$/), z.literal('')]).default(''),
  /** Cloudflare Web Analytics beacon token (cookieless visit counts); off when empty. */
  NEXT_PUBLIC_CF_ANALYTICS_TOKEN: z
    .union([z.string().regex(/^[a-f0-9]{32}$/), z.literal('')])
    .default(''),
  /** Sentry DSN for browser errors (spec §19.4), off when empty. */
  NEXT_PUBLIC_SENTRY_DSN: z.union([z.url(), z.literal('')]).default(''),
  /** Release name sent with error reports: the git tag in production. */
  NEXT_PUBLIC_RELEASE: z.string().default('dev'),
});

const parsed = PublicEnvSchema.safeParse({
  // Each variable must be read explicitly for Next.js to inline it.
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  NEXT_PUBLIC_ENV: process.env.NEXT_PUBLIC_ENV || undefined,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || undefined,
  NEXT_PUBLIC_CLOUD_ENABLED: process.env.NEXT_PUBLIC_CLOUD_ENABLED || undefined,
  NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID || undefined,
  NEXT_PUBLIC_CF_ANALYTICS_TOKEN: process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN || undefined,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN || undefined,
  NEXT_PUBLIC_RELEASE: process.env.NEXT_PUBLIC_RELEASE || undefined,
});

if (!parsed.success) {
  throw new Error(
    `Invalid public environment variables:\n${parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n')}`,
  );
}

export const publicEnv = parsed.data;

/** Only production is indexed; staging and previews are noindex (section 12.2). */
export const isIndexable = publicEnv.NEXT_PUBLIC_ENV === 'production';
