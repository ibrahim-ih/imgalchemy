import type { FormatId } from '@imgalchemy/formats';
import { stat } from 'node:fs/promises';

import sharp, { type Metadata, type Sharp } from 'sharp';

import { ApiError } from './errors.ts';
import {
  MAGICK_INPUTS,
  MAGICK_OUTPUTS,
  type QuantizedOutput,
  magickEncode,
  magickFrames,
  magickToPng,
  pickFrame,
  rawSize,
  rawToTiff,
} from './external.ts';
import type { RunTool } from './tools.ts';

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

/** Resolution PDF pages are rendered at. */
export const PDF_DPI = 150;

async function headerSize(
  file: string,
  from: FormatId,
  run: RunTool,
  timeoutMs: number,
): Promise<{ width: number; height: number }> {
  if (MAGICK_INPUTS.has(from))
    return pickFrame(from, await magickFrames(run, file, from, timeoutMs));
  if (from === 'raw') return rawSize(run, file, timeoutMs);
  let meta: Metadata;
  try {
    meta = await sharp(file, from === 'pdf' ? { page: 0, density: PDF_DPI } : {}).metadata();
  } catch {
    throw new ApiError('CORRUPT_FILE', 'The file could not be read.');
  }
  return { width: meta.width ?? 0, height: meta.pageHeight ?? meta.height ?? 0 };
}

/**
 * Reads the image header only (no decoding) and refuses decompression bombs and damaged files
 * before a job is queued (spec §11).
 */
export async function checkInput(
  file: string,
  from: FormatId,
  maxPixels: number,
  run: RunTool,
  timeoutMs: number,
): Promise<void> {
  const { width, height } = await headerSize(file, from, run, timeoutMs);
  if (!width || !height) throw new ApiError('CORRUPT_FILE', 'The image has no size.');
  if (width * height > maxPixels) {
    throw new ApiError('TOO_MANY_PIXELS', `Image exceeds ${maxPixels} pixels.`, {
      limit: maxPixels,
      width,
      height,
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

export interface ConvertTools {
  /** Real format of the input (magic bytes). */
  from: FormatId;
  run: RunTool;
  /** Path of a scratch file in the job folder (removed by the caller). */
  temp: (name: 'decoded.png' | 'decoded.tiff' | 'encoded.png') => string;
  /** Quantized outputs to hand to ImageMagick in this build (see capabilities). */
  quantizeWithMagick: ReadonlySet<QuantizedOutput>;
}

/**
 * Converts `input` to `output`: native tools first when libvips can't read the input (PSD, BMP,
 * ICO, TGA, RAW), then sharp (EXIF orientation applied, metadata removed unless keepMetadata,
 * first frame only), then ImageMagick for outputs libvips can't write (BMP, ICO, TGA). The whole
 * chain shares one time budget.
 */
export async function convertImage(
  input: string,
  output: string,
  to: FormatId,
  options: Record<string, unknown>,
  { maxPixels, timeoutMs }: ConvertLimits,
  { from, run, temp, quantizeWithMagick }: ConvertTools,
): Promise<ConvertOutput> {
  const deadline = Date.now() + timeoutMs;
  const left = () => {
    const ms = deadline - Date.now();
    if (ms <= 0) throw new ApiError('TIMEOUT', 'The conversion took too long.');
    return ms;
  };
  let timer: NodeJS.Timeout | undefined;
  try {
    let source = input;
    if (MAGICK_INPUTS.has(from)) {
      const frame = pickFrame(from, await magickFrames(run, input, from, left()));
      source = temp('decoded.png');
      await magickToPng(run, input, source, from, frame.index, left());
    } else if (from === 'raw') {
      source = temp('decoded.tiff');
      await rawToTiff(run, input, source, left());
    }

    let image = sharp(source, {
      limitInputPixels: maxPixels,
      failOn: 'error',
      // PDF: first page, rendered at 150 DPI (spec §8.2 offers 72/150/300).
      ...(from === 'pdf' ? { page: 0, pages: 1, density: PDF_DPI } : {}),
    })
      .rotate()
      .timeout({ seconds: Math.max(1, Math.ceil(left() / 1000)) });
    if (options.keepMetadata === true) image = image.keepMetadata();
    const viaMagick =
      MAGICK_OUTPUTS.has(to) ||
      (to === 'gif' && quantizeWithMagick.has('gif')) ||
      (to === 'png' && options.palette === true && quantizeWithMagick.has('png-palette'));
    const work = (viaMagick ? image.png() : encoder(image, to, options)).toFile(
      viaMagick ? temp('encoded.png') : output,
    );
    const budget = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new ApiError('TIMEOUT', 'The conversion took too long.')),
        left(),
      );
    });
    const info = await Promise.race([work, budget]);
    if (!viaMagick) return { width: info.width, height: info.height, size: info.size };

    await magickEncode(run, to, temp('encoded.png'), output, options, left());
    return { width: info.width, height: info.height, size: (await stat(output)).size };
  } catch (error) {
    throw toApiError(error);
  } finally {
    clearTimeout(timer);
  }
}
