import type { FormatId } from '@imgalchemy/formats';

import { ApiError } from './errors.ts';
import { type RunTool, toolError } from './tools.ts';

/**
 * Formats read or written by native tools instead of libvips (spec §7.3): ImageMagick 7 for
 * PSD/BMP/ICO/TGA, LibRaw for camera RAW. Every call names the coder explicitly (`psd:file`), so
 * ImageMagick never guesses a format from the content; the coders allowed at all are limited by
 * docker/imagemagick/policy.xml.
 */

/** ImageMagick coder for each format it handles here. */
const MAGICK_CODER: Partial<Record<FormatId, string>> = {
  psd: 'psd',
  bmp: 'bmp',
  ico: 'ico',
  tga: 'tga',
};

export const MAGICK_INPUTS: ReadonlySet<FormatId> = new Set(['psd', 'bmp', 'ico', 'tga']);
export const MAGICK_OUTPUTS: ReadonlySet<FormatId> = new Set(['bmp', 'ico', 'tga']);

/**
 * Outputs that need a color quantizer: libvips uses libimagequant (GPL-3.0 since 4.x), which the
 * Docker image leaves out; ImageMagick's own quantizer does them there instead.
 */
export type QuantizedOutput = 'gif' | 'png-palette';

export interface Frame {
  index: number;
  width: number;
  height: number;
}

/** Parses `magick identify -format "%p %w %h\n"`: one line per frame/layer. */
export function parseFrames(stdout: string): Frame[] {
  return stdout
    .split('\n')
    .map((line) => line.trim().split(/\s+/).map(Number))
    .filter((n) => n.length === 3 && n.every(Number.isInteger))
    .map(([index = 0, width = 0, height = 0]) => ({ index, width, height }));
}

/**
 * The frame to convert: PSD keeps its flattened composite first; ICO holds several sizes, the
 * largest one is used; others have a single frame.
 */
export function pickFrame(from: FormatId, frames: readonly Frame[]): Frame {
  const [first] = frames;
  if (!first) throw new ApiError('CORRUPT_FILE', 'The file has no image.');
  if (from !== 'ico') return first;
  return frames.reduce((best, f) => (f.width * f.height > best.width * best.height ? f : best));
}

const coder = (format: FormatId) => {
  const name = MAGICK_CODER[format];
  if (!name) throw new ApiError('UNSUPPORTED_PAIR', `No converter for ${format}.`);
  return name;
};

/** Frame list from the header only (`-ping`), for the pixel limit and the frame choice. */
export async function magickFrames(run: RunTool, file: string, from: FormatId, timeoutMs: number) {
  try {
    return parseFrames(
      await run(
        'magick',
        ['identify', '-ping', '-format', '%p %w %h\\n', `${coder(from)}:${file}`],
        timeoutMs,
      ),
    );
  } catch (error) {
    throw toolError(error);
  }
}

/** Decodes one frame to a PNG that sharp then reads. */
export async function magickToPng(
  run: RunTool,
  input: string,
  output: string,
  from: FormatId,
  frame: number,
  timeoutMs: number,
): Promise<void> {
  try {
    await run('magick', [`${coder(from)}:${input}[${frame}]`, `png32:${output}`], timeoutMs);
  } catch (error) {
    throw toolError(error);
  }
}

/** Writes BMP/ICO/TGA from a PNG made by sharp, with the registry options. */
export function magickEncodeArgs(
  to: FormatId,
  input: string,
  output: string,
  options: Record<string, unknown>,
): string[] {
  switch (to) {
    case 'bmp':
      // BMP has no useful alpha in most viewers: flatten on the background color.
      return [
        `png:${input}`,
        '-background',
        String(options.background ?? '#ffffff'),
        '-flatten',
        `bmp3:${output}`,
      ];
    case 'ico': {
      const sizes = String(options.sizes ?? '16,32,48,256');
      if (!/^\d{1,3}(,\d{1,3})*$/.test(sizes))
        throw new ApiError('VALIDATION_ERROR', 'Bad ICO sizes.');
      return [`png:${input}`, '-define', `icon:auto-resize=${sizes}`, `ico:${output}`];
    }
    case 'tga':
      return [`png:${input}`, `tga:${output}`];
    case 'gif':
      return [
        `png:${input}`,
        '-dither',
        options.dithering === false ? 'None' : 'FloydSteinberg',
        '-colors',
        String(Math.min(256, Math.max(2, Math.round(Number(options.colors ?? 256))))),
        `gif:${output}`,
      ];
    case 'png':
      return [`png:${input}`, '-dither', 'FloydSteinberg', '-colors', '256', `png8:${output}`];
    default:
      throw new ApiError('UNSUPPORTED_OUTPUT', `No converter for ${to}.`);
  }
}

export async function magickEncode(
  run: RunTool,
  to: FormatId,
  input: string,
  output: string,
  options: Record<string, unknown>,
  timeoutMs: number,
): Promise<void> {
  try {
    await run('magick', magickEncodeArgs(to, input, output, options), timeoutMs);
  } catch (error) {
    throw toolError(error);
  }
}

/** Parses LibRaw's `raw-identify -v`: the full sensor size. */
export function parseRawSize(stdout: string): { width: number; height: number } | null {
  const match = /Image size:\s*(\d+)\s*x\s*(\d+)/i.exec(stdout);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

export async function rawSize(run: RunTool, file: string, timeoutMs: number) {
  let stdout: string;
  try {
    stdout = await run('raw-identify', ['-v', file], timeoutMs);
  } catch (error) {
    throw toolError(error);
  }
  const size = parseRawSize(stdout);
  if (!size) throw new ApiError('CORRUPT_FILE', 'Not a camera RAW file we can read.');
  return size;
}

/**
 * RAW → 16-bit TIFF with LibRaw (spec §7.3): camera white balance, sRGB output, then sharp does
 * the rest. `-Z` names the output file (no guessing next to the input).
 */
export async function rawToTiff(run: RunTool, input: string, output: string, timeoutMs: number) {
  try {
    await run('dcraw_emu', ['-w', '-o', '1', '-6', '-T', '-Z', output, input], timeoutMs);
  } catch (error) {
    throw toolError(error);
  }
}
