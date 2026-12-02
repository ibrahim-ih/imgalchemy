import type { LocalPatches } from '@/lib/seo/content.ts';

/** Versión v1 (sin servidor): HEIC se convierte en Safari; los demás navegadores llegarán pronto. */
export const local: LocalPatches = {
  pairs: {
    'heic-to-jpg': {
      description:
        'Convierte fotos HEIC del iPhone a JPG gratis, directamente en tu dispositivo con Safari. Los demás navegadores llegarán pronto.',
      answer:
        'Para convertir HEIC a JPG, suelta tus fotos del iPhone en ImgAlchemy y descarga los JPG, gratis y sin registro. En Safari para Mac, iPhone y iPad las fotos nunca salen de tu dispositivo; los demás navegadores llegarán pronto.',
      explainer: {
        2: 'Por eso pasar de HEIC a JPG es la opción segura cuando mandas fotos a alguien, las subes a un formulario o a una web de compraventa, o las guardas en un archivo que tiene que durar años. ImgAlchemy respeta la orientación de tus fotos, elimina la ubicación y los datos de la cámara y te deja elegir la calidad del JPG (82 por defecto, un buen equilibrio entre peso y detalle). Safari en Mac, iPhone y iPad sabe leer HEIC, así que la conversión se hace por completo en tu dispositivo. Chrome, Edge y Firefox todavía no saben decodificar HEIC; el soporte para ellos llegará pronto.',
      },
      faq: {
        0: {
          q: '¿Cómo convierto HEIC a JPG en Windows?',
          a: 'Los navegadores de Windows aún no leen HEIC, y nuestro soporte para ellos llegará pronto. Hoy, lo más sencillo es abrir esta página en Safari en un Mac, iPhone o iPad, o configurar el iPhone para que haga fotos en JPG.',
        },
        2: {
          q: '¿Es seguro convertir fotos HEIC online?',
          a: 'Sí. En Safari las fotos se convierten dentro del navegador y nunca salen de tu dispositivo. No se sube nada y la ubicación se elimina de los JPG.',
        },
      },
    },
    'heic-to-png': {
      description:
        'Pasa tus fotos HEIC del iPhone a PNG sin pérdida, gratis y sin registro, directamente en tu dispositivo con Safari. Los demás navegadores, pronto.',
      answer:
        'Para convertir HEIC a PNG, suelta las fotos en ImgAlchemy, deja PNG como formato de salida y descarga los archivos. Es gratis, y en Safari la conversión se hace en tu dispositivo; los demás navegadores llegarán pronto.',
      faq: {
        2: {
          q: '¿Puedo convertir HEIC a PNG sin subir las fotos?',
          a: 'Sí: en Safari para Mac, iPhone y iPad, que decodifica HEIC por sí mismo, nunca se sube nada. Los demás navegadores aún no leen HEIC; el soporte para ellos llegará pronto.',
        },
      },
    },
  },
  hubs: {
    jpg: {
      description:
        'Convierte HEIC, WebP, PNG, AVIF, TIFF y más a JPG gratis. Las conversiones se hacen en tu dispositivo, sin subir nada.',
    },
    png: {
      description:
        'Convierte JPG, WebP, AVIF, HEIC y SVG a PNG sin pérdida y con transparencia, gratis. Todo se queda en tu navegador.',
      answer:
        'Para convertir una imagen a PNG, suéltala en ImgAlchemy y descarga un PNG sin pérdida que mantiene la transparencia, gratis y sin subir nada.',
    },
  },
};
