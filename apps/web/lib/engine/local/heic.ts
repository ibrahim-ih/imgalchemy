import { EngineError } from '../types.ts';

/**
 * HEIC/HEIF decoder for browsers that can't read it themselves (everything but Safari): libheif
 * with libde265, compiled to WebAssembly (libheif-js, LGPL-3.0, see THIRD_PARTY_LICENSES.md).
 * It is a separate chunk, fetched the first time a HEIC file is converted, and unmodified.
 */

interface HeifImage {
  get_width(): number;
  get_height(): number;
  display(target: ImageData, callback: (result: ImageData | null) => void): void;
  free(): void;
}

interface Libheif {
  HeifDecoder: new () => { decode(data: Uint8Array): HeifImage[] };
}

let libheif: Promise<Libheif> | null = null;

function load(): Promise<Libheif> {
  // The factory instantiates the inlined wasm synchronously and returns the module.
  libheif ??= import('libheif-js/libheif-wasm/libheif-bundle.mjs').then(
    (mod) => mod.default() as Libheif,
  );
  return libheif;
}

/** Decodes the primary image of a HEIC file, rotated and mirrored as the camera recorded it. */
export async function decodeHeic(input: ArrayBuffer, maxPixels: number): Promise<ImageData> {
  const lib = await load();
  const images = new lib.HeifDecoder().decode(new Uint8Array(input));
  const image = images[0];
  if (!image) throw new EngineError('CORRUPT_FILE', 'No image in this HEIC file.');
  try {
    const width = image.get_width();
    const height = image.get_height();
    if (width * height > maxPixels) {
      throw new EngineError('TOO_MANY_PIXELS', `Image too large: ${width}×${height}.`);
    }
    const target = new ImageData(width, height);
    return await new Promise<ImageData>((resolve, reject) => {
      image.display(target, (result) => {
        if (result) resolve(result);
        else reject(new EngineError('CORRUPT_FILE', 'Could not decode this HEIC file.'));
      });
    });
  } finally {
    for (const img of images) img.free();
  }
}
