import type { SeoContent } from '@/lib/seo/content.ts';

const UPDATED = '2026-11-30';

export const hubs: SeoContent['hubs'] = {
  jpg: {
    title: 'Converter em JPG — conversor grátis',
    description:
      'Converta HEIC, WebP, PNG, AVIF, RAW, PSD e outros em JPG de graça. A maioria das conversões acontece no seu dispositivo, sem upload.',
    answer:
      'Para converter qualquer imagem em JPG, solte-a no ImgAlchemy: HEIC, WebP, PNG, AVIF, TIFF e muitos outros viram JPGs que abrem em qualquer lugar, de graça e sem cadastro.',
    updated: UPDATED,
  },
  png: {
    title: 'Converter em PNG — conversor grátis',
    description:
      'Converta JPG, WebP, AVIF, HEIC, SVG e PSD em PNG sem perdas e com transparência, de graça. A maioria das conversões fica no navegador.',
    answer:
      'Para converter uma imagem em PNG, solte-a no ImgAlchemy e baixe um PNG sem perdas que mantém a transparência, de graça e, na maioria dos casos, sem nenhum upload.',
    updated: UPDATED,
  },
  webp: {
    title: 'Converter em WebP — conversor grátis',
    description:
      'Converta JPG, PNG e GIF em WebP para sites mais rápidos, de graça e no navegador. Com ou sem perdas, com transparência.',
    answer:
      'Para converter imagens em WebP, solte seus arquivos JPG, PNG ou GIF no ImgAlchemy e baixe versões WebP mais leves, criadas de graça no seu navegador.',
    updated: UPDATED,
  },
  avif: {
    title: 'Converter em AVIF — conversor grátis',
    description:
      'Converta JPG e PNG em AVIF, o eficiente formato de imagem AV1, de graça e no navegador. Configurações de qualidade e velocidade.',
    answer:
      'Para converter imagens em AVIF, solte seus JPGs ou PNGs no ImgAlchemy e baixe versões AVIF que muitas vezes têm metade do tamanho, codificadas de graça no seu dispositivo.',
    updated: UPDATED,
  },
  gif: {
    title: 'Converter em GIF — conversor grátis',
    description:
      'Converta imagens WebP, PNG e JPG em GIF para apps que exigem esse formato. Grátis, no navegador, com controle do número de cores.',
    answer:
      'Para converter uma imagem em GIF, solte-a no ImgAlchemy, escolha quantas cores manter e baixe o GIF, criado de graça no seu navegador.',
    updated: UPDATED,
  },
  jxl: {
    title: 'Converter em JPEG XL — conversor JXL grátis',
    description:
      'Converta JPG e PNG em JPEG XL (.jxl) para ter arquivos modernos e menores. Grátis, codificado no nosso servidor seguro, excluído em até 1 hora.',
    answer:
      'Para converter imagens em JPEG XL, solte-as no ImgAlchemy e autorize o uso do nosso servidor seguro, que codifica os arquivos .jxl e exclui tudo em até uma hora.',
    updated: UPDATED,
  },
  ico: {
    title: 'Converter em ICO — gerador de favicon',
    description:
      'Crie favicons ICO com tamanhos de 16, 32, 48 e 256 px a partir de PNG, JPG ou SVG, de graça e no seu navegador.',
    answer:
      'Para criar um ícone ICO, solte uma imagem quadrada no ImgAlchemy e baixe um arquivo .ico com os tamanhos de 16, 32, 48 e 256 pixels, criado de graça no seu navegador.',
    updated: UPDATED,
  },
};
