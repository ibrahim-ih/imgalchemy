import type { LocalPatches } from '@/lib/seo/content.ts';

/** Version v1 (sans serveur) : le HEIC se convertit dans Safari, les autres navigateurs suivront. */
export const local: LocalPatches = {
  pairs: {
    'heic-to-jpg': {
      description:
        'Convertissez vos photos iPhone HEIC en JPG gratuitement, directement sur votre appareil dans Safari. Les autres navigateurs arrivent bientôt.',
      answer:
        'Pour convertir un HEIC en JPG, déposez vos photos d’iPhone sur ImgAlchemy et téléchargez les JPG, gratuitement et sans inscription. Dans Safari sur Mac, iPhone et iPad, rien ne quitte votre appareil ; les autres navigateurs arrivent bientôt.',
      explainer: {
        2: 'Passer du HEIC au JPG est donc la solution sûre pour envoyer des photos à un proche, les déposer sur un formulaire ou une plateforme de petites annonces, ou les ranger dans une photothèque faite pour durer. ImgAlchemy respecte l’orientation de vos clichés, retire la position GPS et les données de l’appareil, et vous laisse régler la qualité du JPG (82 par défaut, un bon compromis entre poids et détails). Safari sur Mac, iPhone et iPad sait lire le HEIC : la conversion se fait entièrement sur votre appareil. Chrome, Edge et Firefox ne savent pas encore décoder le HEIC ; leur prise en charge arrive bientôt.',
      },
      faq: {
        0: {
          q: 'Comment convertir un HEIC en JPG sur Windows ?',
          a: 'Les navigateurs sous Windows ne lisent pas encore le HEIC, et notre prise en charge arrive bientôt. Aujourd’hui, le plus simple est d’ouvrir cette page dans Safari sur Mac, iPhone ou iPad, ou de régler l’iPhone pour qu’il prenne des photos en JPG.',
        },
        2: {
          q: 'Est-ce sûr de convertir ses photos HEIC en ligne ?',
          a: 'Oui. Dans Safari, les photos sont converties dans le navigateur et ne quittent jamais votre appareil. Rien n’est envoyé, et la localisation est retirée des JPG.',
        },
      },
    },
    'heic-to-png': {
      description:
        'Transformez vos photos iPhone HEIC en PNG sans perte, gratuitement, directement sur votre appareil dans Safari. Les autres navigateurs arrivent bientôt.',
      answer:
        'Pour convertir un HEIC en PNG, déposez les photos sur ImgAlchemy, gardez PNG comme format de sortie et téléchargez les fichiers. C’est gratuit, et dans Safari la conversion se fait sur votre appareil ; les autres navigateurs arrivent bientôt.',
      faq: {
        2: {
          q: 'Peut-on convertir un HEIC en PNG sans rien envoyer en ligne ?',
          a: 'Oui : dans Safari sur Mac, iPhone et iPad, qui décode le HEIC lui-même, rien n’est jamais envoyé. Les autres navigateurs ne savent pas encore le lire ; leur prise en charge arrive bientôt.',
        },
      },
    },
  },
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
