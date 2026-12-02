import type { LocalPatches } from '@/lib/seo/content.ts';

/** v1 wording (no server): HEIC converts in Safari, other browsers come later. */
export const local: LocalPatches = {
  pairs: {
    'heic-to-jpg': {
      description:
        'Convert iPhone HEIC photos to JPG for free, right on your device in Safari. Support for other browsers is coming soon.',
      answer:
        'To convert HEIC to JPG, drop your iPhone photos on ImgAlchemy and download the JPGs. It is free, needs no sign-up, and in Safari on Mac, iPhone and iPad the photos never leave your device; other browsers are coming soon.',
      explainer: {
        2: 'Converting HEIC to JPG is therefore the safe choice when you send photos to someone, upload them to a form or a marketplace, or keep them in a library that has to last. ImgAlchemy keeps the orientation of your photos, removes the location and camera metadata, and lets you set the JPG quality (82 by default, a good balance between size and detail). Safari on Mac, iPhone and iPad can read HEIC itself, so the conversion runs entirely on your device; Chrome, Edge and Firefox cannot decode HEIC yet, and support for them is coming soon.',
      },
      faq: {
        0: {
          q: 'How do I convert HEIC to JPG on Windows?',
          a: 'Browsers on Windows cannot read HEIC yet, and our support for them is coming soon. Today, the easiest way is to open this page in Safari on a Mac, iPhone or iPad, or to set your iPhone to take JPG photos.',
        },
        2: {
          q: 'Is it safe to convert HEIC photos online?',
          a: 'Yes. In Safari the photos are converted inside the browser and never leave your device. Nothing is uploaded, and location data is removed from the JPGs.',
        },
      },
    },
    'heic-to-png': {
      description:
        'Turn iPhone HEIC photos into lossless PNG files, free and without sign-up, right on your device in Safari. Other browsers are coming soon.',
      answer:
        'To convert HEIC to PNG, drop the photos on ImgAlchemy, keep PNG selected and download the files. It is free, and in Safari the conversion runs on your device; other browsers are coming soon.',
      faq: {
        2: {
          q: 'Can I convert HEIC to PNG without uploading?',
          a: 'Yes: in Safari on Mac, iPhone and iPad, which decodes HEIC itself, nothing is ever uploaded. Other browsers cannot read HEIC yet; support for them is coming soon.',
        },
      },
    },
  },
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
