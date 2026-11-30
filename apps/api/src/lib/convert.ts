import type { FormatId } from '@imgalchemy/formats';
import sharp, { type Metadata, type Sharp } from 'sharp';

import { ApiError } from './errors.ts';

export interface ConvertLimits {
  maxPixels: number;
  timeoutMs: number;
}

export interface ConvertOutput {
  width: number;
  height: number;
  size: number;
}

const num = (v: unknown, fallback: number) => (typeof v === 'number' ? v : fallback);

/**
 * Reads the image header only (no decoding) and refuses decompression bombs and damaged files
 * before a job is queued (spec §11).
 */
export async function checkInput(file: string, maxPixels: number): Promise<void> {
  let meta: Metadata;
  try {
    meta = await sharp(file).metadata();
  } catch {
    throw new ApiError('CORRUPT_FILE', 'The file could not be read.');
  }
  const pixels = (meta.width ?? 0) * (meta.pageHeight ?? meta.height ?? 0);
  if (!meta.width || !meta.height) throw new ApiError('CORRUPT_FILE', 'The image has no size.');
  if (pixels > maxPixels) {
    throw new ApiError('TOO_MANY_PIXELS', `Image exceeds ${maxPixels} pixels.`, {
      limit: maxPixels,
      width: meta.width,
      height: meta.pageHeight ?? meta.height,
    });
  }
}

/** sharp pipeline for one output format, from the validated registry options. */
function encoder(image: Sharp, to: FormatId, o: Record<string, unknown>): Sharp {
  switch (to) {
    case 'jpg':
      return image
        .flatten({ background: String(o.background ?? '#ffffff') })
        .jpeg({ quality: num(o.quality, 82), progressive: o.progressive !== false, mozjpeg: true });
    case 'png':
      return image.png({
        compressionLevel: num(o.compressionLevel, 6),
        palette: o.palette === true,
        effort: o.optimize === true ? 10 : 7,
      });
    case 'webp':
      return image.webp({
        quality: num(o.quality, 80),
        lossless: o.lossless === true,
        effort: num(o.effort, 4),
      });
    case 'avif':
      return image.avif({
        quality: num(o.quality, 60),
        effort: num(o.effort, 4),
        bitdepth: Number(o.bitDepth) === 10 ? 10 : 8,
      });
    case 'gif':
      return image.gif({ colours: num(o.colors, 256), dither: o.dithering === false ? 0 : 1 });
    case 'tiff': {
      const compression = String(o.compression ?? 'lzw');
      return image.tiff({ compression: compression === 'none' ? 'none' : (compression as 'lzw') });
    }
    case 'jxl':
      return image.jxl({
        quality: num(o.quality, 80),
        lossless: o.lossless === true,
        effort: num(o.effort, 7),
      });
    default:
      throw new ApiError('UNSUPPORTED_OUTPUT', `This server can't write ${to}.`);
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  const message = error instanceof Error ? error.message : String(error);
  if (/pixel limit/i.test(message)) return new ApiError('TOO_MANY_PIXELS', 'Image is too large.');
  if (/timeout/i.test(message)) return new ApiError('TIMEOUT', 'The conversion took too long.');
  if (/input|corrupt|premature|unsupported|invalid|bad |vips/i.test(message)) {
    return new ApiError('CORRUPT_FILE', 'The file could not be decoded.');
  }
  return new ApiError('INTERNAL', 'The conversion failed.');
}

/**
 * Converts `input` to `output` with sharp: EXIF orientation applied, metadata (GPS…) removed
 * unless keepMetadata, first frame only (animations are kept in a later step), time-limited.
 */
export async function convertImage(
  input: string,
  output: string,
  to: FormatId,
  options: Record<string, unknown>,
  { maxPixels, timeoutMs }: ConvertLimits,
): Promise<ConvertOutput> {
  let timer: NodeJS.Timeout | undefined;
  try {
    let image = sharp(input, { limitInputPixels: maxPixels, failOn: 'error' })
      .rotate()
      .timeout({ seconds: Math.max(1, Math.ceil(timeoutMs / 1000)) });
    if (options.keepMetadata === true) image = image.keepMetadata();
    const work = encoder(image, to, options).toFile(output);
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new ApiError('TIMEOUT', 'The conversion took too long.')),
        timeoutMs,
      );
    });
    const info = await Promise.race([work, deadline]);
    return { width: info.width, height: info.height, size: info.size };
  } catch (error) {
    throw toApiError(error);
  } finally {
    clearTimeout(timer);
  }
}
