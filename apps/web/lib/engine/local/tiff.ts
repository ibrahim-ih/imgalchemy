import { EngineError } from '../types.ts';
import type { Pixels } from './pixels.ts';

/** First number of a TIFF tag (UTIF gives every tag as an array). */
const tag = (ifd: Record<string, unknown>, id: number): number => {
  const value = ifd[`t${id}`];
  return Array.isArray(value) && typeof value[0] === 'number' ? value[0] : 0;
};

/**
 * TIFF with utif2 (MIT, spec §8.2), loaded on first use. Reads the first page; `pages` tells
 * the UI when the file holds more (multi-page TIFF).
 */
export async function decodeTiff(
  input: ArrayBuffer,
  maxPixels: number,
): Promise<{ pixels: Pixels; pages: number }> {
  const { default: UTIF } = await import('utif2');
  let ifds: ReturnType<typeof UTIF.decode>;
  try {
    ifds = UTIF.decode(input);
  } catch {
    throw new EngineError('CORRUPT_FILE', 'Could not read this TIFF file.');
  }
  const first = ifds[0];
  if (!first) throw new EngineError('CORRUPT_FILE', 'This TIFF file has no image.');
  const width = tag(first, 256);
  const height = tag(first, 257);
  if (width * height > maxPixels) {
    throw new EngineError('TOO_MANY_PIXELS', `Image too large: ${width}×${height}.`);
  }
  try {
    UTIF.decodeImage(input, first);
    const rgba = UTIF.toRGBA8(first);
    if (!first.width || !first.height || rgba.length !== first.width * first.height * 4) {
      throw new Error('unexpected pixel data');
    }
    const data = new Uint8ClampedArray(first.width * first.height * 4);
    data.set(rgba);
    return { pixels: { data, width: first.width, height: first.height }, pages: ifds.length };
  } catch {
    throw new EngineError('CORRUPT_FILE', 'Could not decode this TIFF file.');
  }
}
