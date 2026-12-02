import type { LocalPatches } from '@/lib/seo/content.ts';

/** Versão v1 (sem servidor): o HEIC é convertido no Safari; outros navegadores chegam em breve. */
export const local: LocalPatches = {
  pairs: {
    'heic-to-jpg': {
      description:
        'Converta fotos HEIC do iPhone em JPG de graça, direto no seu dispositivo pelo Safari. Os outros navegadores chegam em breve.',
      answer:
        'Para converter HEIC em JPG, solte as fotos do iPhone no ImgAlchemy e baixe os JPGs, de graça e sem cadastro. No Safari para Mac, iPhone e iPad as fotos nunca saem do seu dispositivo; os outros navegadores chegam em breve.',
      explainer: {
        2: 'Por isso converter HEIC em JPG é a opção segura quando você manda fotos para alguém, envia para um formulário ou site de anúncios ou guarda tudo em um acervo que precisa durar. O ImgAlchemy mantém a orientação das fotos, remove a localização e os dados da câmera e deixa você escolher a qualidade do JPG (82 por padrão, um bom equilíbrio entre tamanho e detalhe). O Safari no Mac, no iPhone e no iPad sabe ler HEIC, então a conversão acontece inteiramente no seu dispositivo. Chrome, Edge e Firefox ainda não decodificam HEIC; o suporte para eles chega em breve.',
      },
      faq: {
        0: {
          q: 'Como converter HEIC em JPG no Windows?',
          a: 'Os navegadores do Windows ainda não leem HEIC, e nosso suporte para eles chega em breve. Hoje, o mais simples é abrir esta página no Safari em um Mac, iPhone ou iPad, ou configurar o iPhone para tirar fotos em JPG.',
        },
        2: {
          q: 'É seguro converter fotos HEIC on-line?',
          a: 'Sim. No Safari, as fotos são convertidas dentro do navegador e nunca saem do seu dispositivo. Nada é enviado, e a localização é removida dos JPGs.',
        },
      },
    },
    'heic-to-png': {
      description:
        'Transforme fotos HEIC do iPhone em PNG sem perdas, de graça e sem cadastro, direto no seu dispositivo pelo Safari. Outros navegadores em breve.',
      answer:
        'Para converter HEIC em PNG, solte as fotos no ImgAlchemy, mantenha o PNG selecionado e baixe os arquivos. É grátis, e no Safari a conversão acontece no seu dispositivo; os outros navegadores chegam em breve.',
      faq: {
        2: {
          q: 'Posso converter HEIC em PNG sem fazer upload?',
          a: 'Sim: no Safari do Mac, iPhone e iPad, que decodifica HEIC sozinho, nada é enviado. Os outros navegadores ainda não leem HEIC; o suporte para eles chega em breve.',
        },
      },
    },
  },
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
