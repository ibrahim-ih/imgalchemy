import type { LocalPatches } from '@/lib/seo/content.ts';

/** v1 wording (no server): the hubs promise device-only conversions. */
export const local: LocalPatches = {
  hubs: {
    jpg: {
      description:
        'Converta HEIC, WebP, PNG, AVIF, TIFF e outros em JPG de graça. As conversões acontecem no seu dispositivo, sem upload.',
    },
    png: {
      description:
        'Converta JPG, WebP, AVIF, HEIC e SVG em PNG sem perdas e com transparência, de graça. Tudo fica no seu navegador.',
      answer:
        'Para converter uma imagem em PNG, solte-a no ImgAlchemy e baixe um PNG sem perdas que mantém a transparência, de graça e sem nenhum upload.',
    },
  },
};
