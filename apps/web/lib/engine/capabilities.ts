import type { FormatId } from '@imgalchemy/formats';

/**
 * What this build of the local engine can do. Kept apart from the codecs so the main bundle
 * can read it without pulling any codec code.
 */

/** Inputs the local engine reads today (HEIC, TIFF, JXL… arrive with their codecs in step 8). */
export const LOCAL_DECODABLE: ReadonlySet<FormatId> = new Set([
  'jpg',
  'png',
  'webp',
  'avif',
  'gif',
  'bmp',
  'ico',
  'svg',
]);

/** Outputs the local engine writes today, in the order the target picker shows them. */
export const LOCAL_TARGETS = [
  'webp',
  'jpg',
  'png',
  'avif',
  'ico',
  'bmp',
] as const satisfies readonly FormatId[];

export const LOCAL_ENCODABLE: ReadonlySet<FormatId> = new Set(LOCAL_TARGETS);
