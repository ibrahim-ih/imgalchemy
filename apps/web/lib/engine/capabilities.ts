import type { FormatId } from '@imgalchemy/formats';

/**
 * What this build of the local engine can do. Kept apart from the codecs so the main bundle
 * can read it without pulling any codec code.
 */

/** Inputs the local engine reads in every browser (TIFF: utif2, JPEG XL: jSquash decoder). */
export const LOCAL_DECODABLE: ReadonlySet<FormatId> = new Set([
  'jpg',
  'png',
  'webp',
  'avif',
  'gif',
  'bmp',
  'ico',
  'svg',
  'tiff',
  'jxl',
]);

/**
 * Inputs read only by the browser's own decoder, when it has one: HEIC (Safari on macOS and
 * iOS). No library is shipped for them yet (spec §18.3: libheif license and HEVC patents).
 */
export const BROWSER_ONLY_INPUTS: ReadonlySet<FormatId> = new Set(['heic']);

/** The browser-only inputs this browser decodes, filled by `probeBrowserDecoders()`. */
export const browserDecoders = new Set<FormatId>();

/** Outputs the local engine writes today, in the order the target picker shows them. */
export const LOCAL_TARGETS = [
  'webp',
  'jpg',
  'png',
  'avif',
  'gif',
  'ico',
  'bmp',
  'pdf',
] as const satisfies readonly FormatId[];

export const LOCAL_ENCODABLE: ReadonlySet<FormatId> = new Set(LOCAL_TARGETS);
