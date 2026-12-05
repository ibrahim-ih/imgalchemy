import type { LocalPatches } from '@/lib/seo/content.ts';

/** v1 wording (no server): the hubs promise device-only conversions. */
export const local: LocalPatches = {
  hubs: {
    jpg: {
      description:
        'HEIC, WebP, PNG, AVIF, TIFF und mehr kostenlos in JPG umwandeln. Die Umwandlung läuft auf deinem Gerät, ganz ohne Upload.',
    },
    png: {
      description:
        'JPG, WebP, AVIF, HEIC und SVG kostenlos in verlustfreies PNG mit Transparenz umwandeln. Alles bleibt in deinem Browser.',
      answer:
        'Um ein Bild in PNG umzuwandeln, zieh es auf ImgAlchemy und lade ein verlustfreies PNG mit erhaltener Transparenz herunter – kostenlos und ganz ohne Upload.',
    },
  },
};
