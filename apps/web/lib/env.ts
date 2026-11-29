import { z } from 'zod';

/** Public env vars, inlined at build time (PROJECT_PROMPT.md section 16). Validated once here. */
const PublicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default('http://localhost:3000'),
  NEXT_PUBLIC_ENV: z.enum(['development', 'staging', 'production']).default('development'),
});

const parsed = PublicEnvSchema.safeParse({
  // Each variable must be read explicitly for Next.js to inline it.
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  NEXT_PUBLIC_ENV: process.env.NEXT_PUBLIC_ENV || undefined,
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
