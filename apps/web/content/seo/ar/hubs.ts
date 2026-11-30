import type { SeoContent } from '@/lib/seo/content.ts';

const UPDATED = '2026-11-30';

export const hubs: SeoContent['hubs'] = {
  jpg: {
    title: 'التحويل إلى JPG: محوّل مجاني',
    description:
      'حوّل HEIC وWebP وPNG وAVIF وRAW وPSD وغيرها إلى JPG مجانًا. تجري معظم التحويلات على جهازك دون رفع أي ملف.',
    answer:
      'لتحويل أي صورة إلى JPG، أفلتها في ImgAlchemy: تتحول ملفات HEIC وWebP وPNG وAVIF وTIFF وغيرها إلى ملفات JPG تُفتح في كل مكان، مجانًا ودون تسجيل.',
    updated: UPDATED,
  },
  png: {
    title: 'التحويل إلى PNG: محوّل مجاني',
    description:
      'حوّل JPG وWebP وAVIF وHEIC وSVG وPSD إلى PNG بلا فقدان مع الشفافية، مجانًا. تبقى معظم التحويلات داخل متصفحك.',
    answer:
      'لتحويل صورة إلى PNG، أفلتها في ImgAlchemy ونزّل ملف PNG بلا فقدان يحافظ على الشفافية، مجانًا ودون رفع أي ملف في معظم الحالات.',
    updated: UPDATED,
  },
  webp: {
    title: 'التحويل إلى WebP: محوّل مجاني',
    description:
      'حوّل JPG وPNG وGIF إلى WebP لمواقع أسرع، مجانًا وفي متصفحك. مع فقدان أو بلا فقدان، ومع الشفافية.',
    answer:
      'لتحويل الصور إلى WebP، أفلت ملفات JPG أو PNG أو GIF في ImgAlchemy ونزّل نسخ WebP أخف، تُنشأ مجانًا في متصفحك.',
    updated: UPDATED,
  },
  avif: {
    title: 'التحويل إلى AVIF: محوّل مجاني',
    description:
      'حوّل JPG وPNG إلى AVIF، صيغة الصور AV1 فائقة الكفاءة، مجانًا وفي متصفحك، مع إعدادات للجودة والسرعة.',
    answer:
      'لتحويل الصور إلى AVIF، أفلت ملفات JPG أو PNG في ImgAlchemy ونزّل نسخ AVIF تكون غالبًا بنصف الحجم، تُرمَّز مجانًا على جهازك.',
    updated: UPDATED,
  },
  gif: {
    title: 'التحويل إلى GIF: محوّل مجاني',
    description:
      'حوّل صور WebP وPNG وJPG إلى GIF للتطبيقات التي تتطلبها. مجانًا وفي متصفحك، مع التحكم في عدد الألوان.',
    answer:
      'لتحويل صورة إلى GIF، أفلتها في ImgAlchemy، واختر عدد الألوان التي تريد الاحتفاظ بها، ثم نزّل ملف GIF الذي يُنشأ مجانًا في متصفحك.',
    updated: UPDATED,
  },
  jxl: {
    title: 'التحويل إلى JPEG XL: محوّل JXL مجاني',
    description:
      'حوّل JPG وPNG إلى JPEG XL ‏(.jxl) لملفات حديثة أصغر. مجانًا، تُرمَّز على خادمنا الآمن وتُحذف خلال ساعة.',
    answer:
      'لتحويل الصور إلى JPEG XL، أفلتها في ImgAlchemy ووافق على استخدام خادمنا الآمن، الذي يرمّز ملفات ‎.jxl ثم يحذف كل شيء خلال ساعة.',
    updated: UPDATED,
  },
  ico: {
    title: 'التحويل إلى ICO: صانع أيقونات المواقع',
    description:
      'أنشئ أيقونات مواقع بصيغة ICO بأحجام 16 و32 و48 و256 بكسل من PNG أو JPG أو SVG، مجانًا وفي متصفحك.',
    answer:
      'لإنشاء أيقونة ICO، أفلت صورة مربعة في ImgAlchemy ونزّل ملف ‎.ico يضم الأحجام 16 و32 و48 و256 بكسل، يُنشأ مجانًا في متصفحك.',
    updated: UPDATED,
  },
};
