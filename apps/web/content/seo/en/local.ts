import type { LocalPatches } from '@/lib/seo/content.ts';

/** v1 wording (no server): the hubs promise device-only conversions. */
export const local: LocalPatches = {
  hubs: {
    jpg: {
      description:
        'Convert HEIC, WebP, PNG, AVIF, TIFF and more to JPG for free. Conversions run on your device, with no upload.',
    },
    png: {
      description:
        'Convert JPG, WebP, AVIF, HEIC and SVG to lossless PNG with transparency, free. Everything stays in your browser.',
      answer:
        'To convert an image to PNG, drop it on ImgAlchemy and download a lossless PNG that keeps transparency, for free and without any upload.',
    },
  },
};
