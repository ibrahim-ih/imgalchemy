import type { LocalPatches } from '@/lib/seo/content.ts';

/** v1 wording (no server): the hubs promise device-only conversions. */
export const local: LocalPatches = {
  hubs: {
    jpg: {
      description:
        'حوّل HEIC وWebP وPNG وAVIF وTIFF وغيرها إلى JPG مجانًا. تجري التحويلات على جهازك دون رفع أي ملف.',
    },
    png: {
      description:
        'حوّل JPG وWebP وAVIF وHEIC وSVG إلى PNG بلا فقدان مع الشفافية، مجانًا. يبقى كل شيء داخل متصفحك.',
      answer:
        'لتحويل صورة إلى PNG، أفلتها في ImgAlchemy ونزّل ملف PNG بلا فقدان يحافظ على الشفافية، مجانًا ودون رفع أي ملف.',
    },
  },
};
