import type { LocalPatches } from '@/lib/seo/content.ts';

/** v1 wording (no server): the hubs promise device-only conversions. */
export const local: LocalPatches = {
  hubs: {
    jpg: {
      description:
        'Convierte HEIC, WebP, PNG, AVIF, TIFF y más a JPG gratis. Las conversiones se hacen en tu dispositivo, sin subir nada.',
    },
    png: {
      description:
        'Convierte JPG, WebP, AVIF, HEIC y SVG a PNG sin pérdida y con transparencia, gratis. Todo se queda en tu navegador.',
      answer:
        'Para convertir una imagen a PNG, suéltala en ImgAlchemy y descarga un PNG sin pérdida que mantiene la transparencia, gratis y sin subir nada.',
    },
  },
};
