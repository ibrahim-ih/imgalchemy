import type { LocalPatches } from '@/lib/seo/content.ts';

/** v1-Fassung (ohne Server): HEIC wird in Safari umgewandelt, andere Browser folgen. */
export const local: LocalPatches = {
  pairs: {
    'heic-to-jpg': {
      description:
        'iPhone-Fotos kostenlos von HEIC in JPG umwandeln, direkt auf deinem Gerät in Safari. Andere Browser folgen bald.',
      answer:
        'Um HEIC in JPG umzuwandeln, zieh deine iPhone-Fotos auf ImgAlchemy und lade die JPGs herunter – kostenlos und ohne Anmeldung. In Safari auf Mac, iPhone und iPad verlassen die Fotos nie dein Gerät; andere Browser folgen bald.',
      explainer: {
        2: 'HEIC in JPG umzuwandeln ist deshalb die sichere Wahl, wenn du Fotos verschickst, in ein Formular oder auf einen Marktplatz hochlädst oder in einem Archiv aufbewahrst, das lange halten soll. ImgAlchemy behält die Ausrichtung deiner Fotos bei, entfernt Standort- und Kameradaten und lässt dich die JPG-Qualität wählen (standardmäßig 82, ein guter Kompromiss aus Dateigröße und Details). Safari auf Mac, iPhone und iPad kann HEIC selbst lesen, die Umwandlung läuft also vollständig auf deinem Gerät. Chrome, Edge und Firefox können HEIC noch nicht dekodieren; die Unterstützung für sie folgt bald.',
      },
      faq: {
        0: {
          q: 'Wie wandle ich HEIC unter Windows in JPG um?',
          a: 'Browser unter Windows können HEIC noch nicht lesen, unsere Unterstützung dafür folgt bald. Am einfachsten öffnest du diese Seite heute in Safari auf Mac, iPhone oder iPad oder stellst das iPhone auf JPG-Aufnahmen um.',
        },
        2: {
          q: 'Ist es sicher, HEIC-Fotos online umzuwandeln?',
          a: 'Ja. In Safari werden die Fotos im Browser umgewandelt und verlassen nie dein Gerät. Es wird nichts hochgeladen, und Standortdaten werden aus den JPGs entfernt.',
        },
      },
    },
    'heic-to-png': {
      description:
        'iPhone-Fotos von HEIC in verlustfreies PNG umwandeln, kostenlos und ohne Anmeldung, direkt auf deinem Gerät in Safari. Andere Browser folgen bald.',
      answer:
        'Um HEIC in PNG umzuwandeln, zieh die Fotos auf ImgAlchemy, lass PNG als Zielformat ausgewählt und lade die Dateien herunter. Das ist kostenlos, und in Safari läuft die Umwandlung auf deinem Gerät; andere Browser folgen bald.',
      faq: {
        2: {
          q: 'Kann ich HEIC in PNG umwandeln, ohne etwas hochzuladen?',
          a: 'Ja: In Safari auf Mac, iPhone und iPad, das HEIC selbst dekodiert, wird nie etwas hochgeladen. Andere Browser können HEIC noch nicht lesen; die Unterstützung für sie folgt bald.',
        },
      },
    },
  },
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
