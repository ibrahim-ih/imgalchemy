import type * as OxipngCodec from '@jsquash/oxipng/codec/pkg/squoosh_oxipng.js';

/**
 * Single-threaded OxiPNG. We don't use `@jsquash/oxipng/optimise`: it can load the
 * wasm-bindgen-rayon build (pkg-parallel), whose worker helper spawns itself. Turbopack never
 * finishes building that circular worker graph, so `next build` hangs. Threads need
 * crossOriginIsolated (COOP/COEP) anyway, which this site doesn't enable.
 */
type Oxipng = typeof OxipngCodec;

let ready: Promise<Oxipng> | undefined;

async function load(): Promise<Oxipng> {
  const oxipng = await import('@jsquash/oxipng/codec/pkg/squoosh_oxipng.js');
  await oxipng.default();
  return oxipng;
}

export interface OxipngOptions {
  level: number;
  interlace: boolean;
  optimiseAlpha: boolean;
}

export default async function optimisePng(
  png: ArrayBuffer,
  { level, interlace, optimiseAlpha }: OxipngOptions,
): Promise<ArrayBuffer> {
  ready ??= load();
  const { optimise } = await ready;
  return optimise(new Uint8Array(png), level, interlace, optimiseAlpha).buffer as ArrayBuffer;
}
