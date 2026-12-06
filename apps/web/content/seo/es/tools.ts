import type { SeoContent } from '@/lib/seo/content.ts';

/** The resize and compress tool pages (spec Phase 2). */
export const tools: SeoContent['tools'] = {
  compress: {
    title: 'Comprimir imágenes a un tamaño exacto',
    description:
      'Comprime imágenes JPG, PNG y WebP a 100 KB, 200 KB o el tamaño que elijas, en el navegador. Gratis, sin subir nada y con descarga en ZIP.',
    h1: 'Comprimir imágenes a un tamaño exacto',
    answer:
      'Para comprimir una imagen, elige un tamaño objetivo como 200 KB, suelta tus imágenes y descárgalas: ImgAlchemy encuentra la mejor calidad que cabe. Es gratis y se hace en tu navegador, sin subir nada.',
    explainer: [
      'Los formularios en línea, los portales de empleo, los trámites de visado y los servicios de correo suelen rechazar imágenes por encima de un límite: 100 KB para una foto de carnet, 500 KB para una foto de perfil, 2 MB para un adjunto. Dar con la calidad correcta a mano exige varios intentos, y la mayoría de compresores te dan un archivo más pequeño sin decirte si lo van a aceptar.',
      'ImgAlchemy funciona al revés. Eliges el tamaño que cada imagen no debe superar y el conversor prueba calidades por ti, unas seis codificaciones por imagen, quedándose con la más alta que cabe. El resultado se guarda en JPG por defecto, el formato que aceptan todas las webs; WebP y AVIF llegan al mismo tamaño con más detalle cuando la web los admite. PNG, GIF y los demás formatos sin pérdida no tienen calidad que bajar, así que no sirven para apuntar a un tamaño.',
      'Cuando ni siquiera la calidad más baja basta, la ficha del archivo lo indica. Pasa con fotos muy grandes y tamaños objetivo pequeños: cambia antes el tamaño de la imagen con la herramienta Cambiar tamaño, porque menos píxeles reducen el archivo mucho más que la calidad. Tus imágenes se comprimen en tu dispositivo, nunca se suben y se les quita la ubicación.',
    ],
    faq: [
      {
        q: '¿Cómo comprimo una foto a 100 KB?',
        a: 'Elige 100 KB como tamaño objetivo, suelta la foto y descarga el JPG. Si la ficha dice que no se alcanzó el tamaño, reduce antes la foto, por ejemplo a 1200 píxeles de ancho.',
      },
      {
        q: '¿Qué formato comprime mejor?',
        a: 'AVIF suele dar el archivo más pequeño con el mismo aspecto, luego WebP y después JPG. JPG sigue siendo la opción más segura si no sabes qué acepta la web.',
      },
      {
        q: '¿La compresión cambia las dimensiones de la imagen?',
        a: 'No. Solo baja la calidad; el ancho y el alto se mantienen, salvo que también cambies el tamaño de la imagen.',
      },
      {
        q: '¿Puedo comprimir archivos PNG?',
        a: 'Sí, guardándolos en JPG, WebP o AVIF, que pueden apuntar a un tamaño. Las zonas transparentes quedan blancas en JPG; WebP y AVIF las conservan.',
      },
      {
        q: '¿Se suben mis imágenes para comprimirlas?',
        a: 'No. La compresión se hace en tu navegador, así que las imágenes se quedan en tu dispositivo.',
      },
    ],
    updated: '2026-12-06',
  },
  resize: {
    title: 'Cambiar el tamaño de imágenes online — Gratis',
    description:
      'Cambia el tamaño de tus fotos para Instagram, Full HD, 4K o el ancho y alto que quieras, en el navegador. Recortar o encajar, ZIP. Gratis.',
    h1: 'Cambiar el tamaño de imágenes',
    answer:
      'Para cambiar el tamaño de una imagen, elige un ajuste rápido como «Publicación de Instagram» o escribe un ancho y un alto, y luego suelta tus imágenes y descárgalas. Es gratis, mantiene las proporciones salvo que elijas estirar y se hace en tu navegador.',
    explainer: [
      'Los móviles hacen fotos de 12 a 50 megapíxeles, mucho más de lo que necesita una web, una red social o un correo. Unas dimensiones menores dan archivos mucho más ligeros, subidas y páginas más rápidas, y evitan que una plataforma reduzca tu imagen mal por su cuenta. Cambiar el tamaño también sirve para conseguir la forma exacta que pide un formato, como un cuadrado para una tienda o una imagen vertical para una historia.',
      'Los ajustes rápidos cubren los casos habituales: publicación de Instagram (1080 × 1080) e historia (1080 × 1920), foto de producto (1000 × 1000), Full HD (1920 × 1080) y 4K (3840 × 2160). «Encajar dentro» mantiene toda la imagen dentro del marco; «Recortar para llenar» cubre el marco y recorta los bordes alrededor del centro; «Estirar» fuerza el tamaño exacto. Deja vacío el ancho o el alto para escalar por un solo lado, y mantén activado «No ampliar» para que las imágenes pequeñas no acaben borrosas.',
      'Cada imagen se redimensiona con un suavizado de alta calidad y se guarda en el formato que elijas, así que cambias el tamaño y conviertes a WebP o JPG en un solo paso. Puedes procesar una carpeta entera de una vez y descargarla en ZIP, y nada sale de tu dispositivo.',
    ],
    faq: [
      {
        q: '¿Qué tamaño debe tener una publicación de Instagram?',
        a: '1080 × 1080 píxeles para una publicación cuadrada, lo que genera el ajuste «Publicación de Instagram» recortando alrededor del centro. Las verticales miden 1080 × 1350.',
      },
      {
        q: '¿Cómo cambio el tamaño sin recortar?',
        a: 'Elige «Encajar dentro»: toda la imagen cabe en el ancho y el alto que indiques, y uno de los lados puede quedar más pequeño para mantener las proporciones.',
      },
      {
        q: '¿Puedo cambiar el tamaño de muchas fotos a la vez?',
        a: 'Sí. Suelta una selección o una carpeta; todas las imágenes reciben el mismo tamaño y puedes descargarlas juntas en un ZIP.',
      },
      {
        q: '¿Cambiar el tamaño reduce la calidad?',
        a: 'Una imagen reducida sigue nítida a su nuevo tamaño. Ampliar no añade detalle, por eso «No ampliar» viene activado por defecto.',
      },
    ],
    updated: '2026-12-06',
  },
};
