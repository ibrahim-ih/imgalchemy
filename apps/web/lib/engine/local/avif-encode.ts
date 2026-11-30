import type { EncodeOptions } from '@jsquash/avif/meta.js';

/**
 * Single-threaded AVIF encoder. We don't use `@jsquash/avif/encode`: it picks the pthreads
 * build (avif_enc_mt), whose worker imports itself back. Turbopack never finishes building
 * that circular worker graph, so `next build` hangs. The threaded build needs
 * crossOriginIsolated (COOP/COEP) anyway, which this site doesn't enable.
 */
type AvifModule = {
  encode(
    data: BufferSource,
    width: number,
    height: number,
    options: EncodeOptions,
  ): Uint8Array | null;
};

let modulePromise: Promise<AvifModule> | undefined;

async function load(): Promise<AvifModule> {
  const [{ default: factory }, { initEmscriptenModule }] = await Promise.all([
    import('@jsquash/avif/codec/enc/avif_enc.js'),
    import('@jsquash/avif/utils.js'),
  ]);
  return initEmscriptenModule(factory, undefined) as Promise<AvifModule>;
}

export default async function encodeAvif(
  data: ImageData,
  options: Partial<EncodeOptions> = {},
): Promise<ArrayBuffer> {
  modulePromise ??= load();
  const { defaultOptions } = await import('@jsquash/avif/meta.js');
  const codec = await modulePromise;
  const output = codec.encode(new Uint8Array(data.data.buffer), data.width, data.height, {
    ...defaultOptions,
    ...options,
  });
  if (!output) throw new Error('AVIF encoding error.');
  return output.buffer as ArrayBuffer;
}
