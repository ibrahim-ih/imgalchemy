import type { Pixels } from './pixels.ts';

/**
 * Static GIF with gifenc (MIT, spec decision for step 8), loaded on first use. One frame,
 * up to `colors` colors, 1-bit transparency (GIF has nothing finer). Animated GIF output is
 * done by the server.
 */
export async function encodeGif(img: Pixels, colors: number): Promise<ArrayBuffer> {
  const { GIFEncoder, applyPalette, quantize } = await import('gifenc');
  const maxColors = Math.min(256, Math.max(2, Math.round(colors)));
  const palette = quantize(img.data, maxColors, { format: 'rgba4444', oneBitAlpha: true });
  const index = applyPalette(img.data, palette, 'rgba4444');
  const transparentIndex = palette.findIndex((color) => color[3] === 0);
  const gif = GIFEncoder();
  gif.writeFrame(index, img.width, img.height, {
    palette,
    ...(transparentIndex >= 0 ? { transparent: true, transparentIndex } : {}),
  });
  gif.finish();
  return gif.bytes().buffer;
}

/**
 * Number of frames in a GIF, read from its block structure without decoding any pixel.
 * Stops at `limit`: the UI only needs to know "more than one" (only the first frame is kept).
 */
export function gifFrameCount(bytes: Uint8Array, limit = 2): number {
  const sig = String.fromCharCode(...bytes.subarray(0, 6));
  if (sig !== 'GIF87a' && sig !== 'GIF89a') return 0;
  let at = 13;
  const packed = bytes[10] ?? 0;
  if (packed & 0x80) at += 3 * 2 ** ((packed & 0x07) + 1); // global color table
  // Data sub-blocks: length byte, data…, ended by a 0 length.
  const skipSubBlocks = () => {
    while (at < bytes.length) {
      const size = bytes[at] ?? 0;
      at += 1 + size;
      if (size === 0) return;
    }
  };
  let frames = 0;
  while (at < bytes.length && frames < limit) {
    const block = bytes[at];
    if (block === 0x2c) {
      frames++;
      const local = bytes[at + 9] ?? 0;
      at += 10;
      if (local & 0x80) at += 3 * 2 ** ((local & 0x07) + 1); // local color table
      at += 1; // LZW minimum code size
      skipSubBlocks();
    } else if (block === 0x21) {
      at += 2; // introducer + label
      skipSubBlocks();
    } else {
      break; // 0x3b trailer, or damaged data
    }
  }
  return frames;
}
