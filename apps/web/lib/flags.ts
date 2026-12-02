/**
 * Feature flags, inlined at build time. Read `process.env` directly (no Zod) so client code can
 * import this file cheaply; `lib/env.ts` validates the same variables on the server.
 */

/**
 * The cloud path (secure server for RAW, PSD, PDF, JPEG XL output, HEIC outside Safari).
 * Off in v1: those conversions show "Coming soon" and nothing is ever uploaded. On in v2.
 */
export const CLOUD_ENABLED = process.env.NEXT_PUBLIC_CLOUD_ENABLED === 'true';
