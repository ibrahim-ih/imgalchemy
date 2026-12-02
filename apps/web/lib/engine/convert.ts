import type { ConvertOptions, FormatId } from '@imgalchemy/formats';

import { BROWSER_ONLY_INPUTS } from './capabilities.ts';
import { WorkerPool } from './pool.ts';
import { type ConvertResult, EngineError, type LocalEngine } from './types.ts';

export { probeBrowserDecoders } from './probe.ts';

let pool: WorkerPool | null = null;

/** The shared pool, created on the first conversion so the landing page loads no worker. */
export function getPool(): WorkerPool {
  pool ??= new WorkerPool();
  return pool;
}

/**
 * SVG can only be rasterized on the main thread (no DOM in workers). It is drawn through an
 * <img>, where scripts never run and external resources are never loaded.
 */
async function rasterizeSvg(file: Blob): Promise<ImageBitmap> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    // SVGs without intrinsic size get a sensible default width.
    const width = img.naturalWidth || 1024;
    const height = img.naturalHeight || Math.round(width * 0.75);
    return await createImageBitmap(img, { resizeWidth: width, resizeHeight: height });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function convertLocally(
  file: Blob,
  from: FormatId,
  to: FormatId,
  engine: LocalEngine,
  options: ConvertOptions,
  signal?: AbortSignal,
): Promise<ConvertResult> {
  const bitmap =
    from === 'svg'
      ? await rasterizeSvg(file)
      : // HEIC & co.: only the page's own decoder can read them (it applies the EXIF rotation).
        // A file it refuses (another HEVC profile…) goes to the cloud path, not "damaged".
        BROWSER_ONLY_INPUTS.has(from)
        ? await createImageBitmap(file).catch(() => {
            throw new EngineError(
              'NEEDS_SERVER',
              `This browser could not decode this ${from} file.`,
            );
          })
        : undefined;
  const input = bitmap ? new ArrayBuffer(0) : await file.arrayBuffer();
  return getPool().run({ input, from, to, engine, options, bitmap }, signal);
}
