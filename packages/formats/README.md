# @imgalchemy/formats

The format registry shared by the web app and the API (PROJECT_PROMPT.md section 8).

```ts
import { detect, route, defaultOptions, FORMATS } from '@imgalchemy/formats';

detect(firstBytes, 'IMG_0001.JPG'); // 'heic' — the real format, whatever the extension
route('heic', 'jpg', defaultOptions('jpg')); // 'wasm' — converted on the device
route('raw', 'jpg'); // 'server'
route('jpg', 'svg'); // null — impossible pair
```

## `route(from, to, options)`

1. `server` when an option needs it: 10-bit AVIF, or an animated input (`animated: true`) whose
   output keeps the animation (except GIF → GIF, done with gifsicle in the browser).
2. `native` when the browser's own codecs read the input and write the output, and no option
   needs our encoders (`progressive` JPG → MozJPEG, `optimize`/`palette` PNG, `lossless` WebP).
3. `wasm` when both ends can run on the device in our worker codecs.
4. `server` when one end has no local codec, `null` when the server can't do it either.

It is the static answer from the registry. The web engine router (step 5) also checks what the
current browser supports, such as native AVIF decoding.

## `detect(bytes, fileName?)`

Reads the first `DETECT_BYTES` bytes. ISO-BMFF files (HEIC, AVIF, CR3) are told apart by their
`ftyp` brands. NEF, ARW and DNG have a plain TIFF header, so the extension decides between TIFF
and RAW. SVG is sniffed as text (root `<svg>` element). TGA has no signature and is accepted on
its extension only.

## Adding a format

1. Add the id to `FORMAT_IDS` (`src/types.ts`).
2. Add its entry to `FORMATS` (`src/registry.ts`): extensions, MIME, magic bytes, engines,
   features, options, SEO flags. Add it to `SIGNATURE_ORDER` in `src/detect.ts` if it has magic bytes.
3. Add detection and routing cases to the tests, and the option labels to the UI messages.
