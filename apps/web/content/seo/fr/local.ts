import type { LocalPatches } from '@/lib/seo/content.ts';

/** v1 wording (no server): the hubs promise device-only conversions. */
export const local: LocalPatches = {
  hubs: {
    jpg: {
      description:
        'Convertissez HEIC, WebP, PNG, AVIF, TIFF et bien d’autres en JPG, gratuitement. Les conversions se font sur votre appareil, sans aucun envoi.',
    },
    png: {
      description:
        'Convertissez JPG, WebP, AVIF, HEIC et SVG en PNG sans perte avec transparence, gratuitement. Tout reste dans votre navigateur.',
      answer:
        'Pour convertir une image en PNG, déposez-la sur ImgAlchemy et téléchargez un PNG sans perte qui garde la transparence, gratuitement et sans aucun envoi.',
    },
  },
};
