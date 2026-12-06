import type { SeoContent } from '@/lib/seo/content.ts';

/** The resize and compress tool pages (spec Phase 2). */
export const tools: SeoContent['tools'] = {
  compress: {
    title: 'Compress Images to a Target Size — Free',
    description:
      'Compress JPG, PNG and WebP images to 100 KB, 200 KB or any size you choose, right in your browser. Free, no upload, batch ZIP download.',
    h1: 'Compress images to a target size',
    answer:
      'To compress an image, pick a target size such as 200 KB, drop your images and download them: ImgAlchemy finds the best quality that fits. It is free and runs in your browser, with no upload.',
    explainer: [
      'Online forms, job portals, visa applications and email providers often refuse images above a limit: 100 KB for an ID photo, 500 KB for a profile picture, 2 MB for an attachment. Guessing the right quality by hand takes several tries, and most compressors give you a smaller file without saying whether it will be accepted.',
      'ImgAlchemy works the other way round. You choose the size each image must stay under, and the converter tries qualities for you, about six encodes per image, keeping the highest one whose file fits. The result is saved as JPG by default, the format every site accepts; WebP and AVIF reach the same size with better detail when the site supports them. PNG, GIF and other lossless formats have no quality to lower, so they are not used for a target size.',
      'When even the lowest quality is still too big, the card says so. That happens with very large photos and small targets: resize the image first with the Resize tool, since fewer pixels shrink the file far more than quality does. Your images are compressed on your device and never uploaded, and location data is removed.',
    ],
    faq: [
      {
        q: 'How do I compress a photo to 100 KB?',
        a: 'Choose 100 KB as the target size, drop the photo and download the JPG. If the card says the target was missed, resize the photo first, for example to 1200 pixels wide.',
      },
      {
        q: 'Which format compresses best?',
        a: "AVIF usually gives the smallest file for the same look, then WebP, then JPG. JPG remains the safest choice when you don't know what the site accepts.",
      },
      {
        q: 'Will compression change the image dimensions?',
        a: 'No. Only the quality is lowered; the width and height stay the same unless you resize the image as well.',
      },
      {
        q: 'Can I compress PNG files?',
        a: 'Yes, by saving them as JPG, WebP or AVIF, which can reach a size. Transparent areas become white in JPG; WebP and AVIF keep them.',
      },
      {
        q: 'Are my images uploaded to compress them?',
        a: 'No. The compression runs in your browser, so the images stay on your device.',
      },
    ],
    updated: '2026-12-06',
  },
  resize: {
    title: 'Resize Images Online — Free, No Upload',
    description:
      'Resize photos for Instagram, Full HD, 4K or any width and height, in your browser. Crop to fill or fit inside, batch ZIP. Free, no upload.',
    h1: 'Resize images',
    answer:
      'To resize an image, choose a preset such as Instagram post or type a width and height, then drop your images and download them. It is free, keeps the proportions unless you choose to stretch, and runs in your browser.',
    explainer: [
      'Phones take photos of 12 to 50 megapixels, far more than a website, a social network or an email needs. Smaller dimensions mean much lighter files, faster uploads and pages, and no surprise when a platform resizes your image badly on its own. Resizing is also how you get the exact shape a format asks for, such as a square for a shop or a tall picture for a story.',
      "The presets cover the common cases: Instagram post (1080 × 1080) and story (1080 × 1920), product photo (1000 × 1000), Full HD (1920 × 1080) and 4K (3840 × 2160). Fit inside keeps the whole image within the box; Crop to fill covers the box and trims the edges around the center; Stretch forces the exact size. Leave the width or the height empty to scale by one side only, and keep Don't enlarge on so that small images are not blown up into blurry ones.",
      'Each image is resized with high-quality smoothing and saved in the format you pick, so you can resize and convert to WebP or JPG in one step. A whole folder can be processed at once and downloaded as a ZIP, and nothing ever leaves your device.',
    ],
    faq: [
      {
        q: 'What size should an Instagram post be?',
        a: '1080 × 1080 pixels for a square post, which the Instagram post preset produces by cropping around the center. Portrait posts use 1080 × 1350.',
      },
      {
        q: 'How do I resize without cropping?',
        a: 'Choose Fit inside: the whole image fits within the width and height you set, and one side may end up smaller to keep the proportions.',
      },
      {
        q: 'Can I resize many photos at once?',
        a: 'Yes. Drop a selection or a folder; every image gets the same size, and you can download them all in one ZIP.',
      },
      {
        q: 'Does resizing reduce quality?',
        a: "Making an image smaller keeps it sharp at its new size. Enlarging adds no detail, which is why Don't enlarge is on by default.",
      },
    ],
    updated: '2026-12-06',
  },
};
