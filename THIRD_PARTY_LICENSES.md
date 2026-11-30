# Third-party licenses

Libraries that ship to the browser with ImgAlchemy, with their license. Each license text is in
the package (`node_modules/<package>/LICENSE*`); codecs compiled to WebAssembly also include the
license of the upstream project (`codec/LICENSE.codec.md` in the jSquash packages).

Before adding a codec, add it here and check its license (see the project spec, §18.3).

## Image codecs (loaded on demand, in a Web Worker)

| Package                                                   | Version | License      | Used for                                       | Upstream codec                           |
| --------------------------------------------------------- | ------- | ------------ | ---------------------------------------------- | ---------------------------------------- |
| [@jsquash/jpeg](https://github.com/jamsinclair/jSquash)   | 1.6.0   | Apache-2.0   | JPEG decode/encode (MozJPEG)                   | MozJPEG / libjpeg-turbo (BSD-style, IJG) |
| [@jsquash/png](https://github.com/jamsinclair/jSquash)    | 3.1.1   | Apache-2.0   | PNG decode/encode                              | see `codec/LICENSE.codec.md`             |
| [@jsquash/oxipng](https://github.com/jamsinclair/jSquash) | 2.3.0   | Apache-2.0   | PNG optimization                               | OxiPNG (MIT)                             |
| [@jsquash/webp](https://github.com/jamsinclair/jSquash)   | 1.5.0   | Apache-2.0   | WebP decode/encode                             | libwebp (BSD-3-Clause)                   |
| [@jsquash/avif](https://github.com/jamsinclair/jSquash)   | 2.1.1   | Apache-2.0   | AVIF decode/encode (single-threaded build)     | libavif (BSD-2-Clause)                   |
| [@jsquash/jxl](https://github.com/jamsinclair/jSquash)    | 1.3.0   | Apache-2.0   | JPEG XL **decode only**                        | libjxl (BSD-3-Clause)                    |
| [utif2](https://github.com/photopea/UTIF.js)              | 4.1.0   | MIT          | TIFF decode                                    | —                                        |
| [pako](https://github.com/nodeca/pako)                    | 1.0.11  | MIT AND Zlib | deflate data inside TIFF (dependency of utif2) | zlib port                                |
| [gifenc](https://github.com/mattdesl/gifenc)              | 1.0.3   | MIT          | static GIF encode                              | —                                        |

## Other browser libraries

| Package                                                                        | Version | License    | Used for                   |
| ------------------------------------------------------------------------------ | ------- | ---------- | -------------------------- |
| [client-zip](https://github.com/Touffy/client-zip)                             | 2.5.1   | MIT        | "Download all" ZIP         |
| [comlink](https://github.com/GoogleChromeLabs/comlink)                         | 4.4.2   | Apache-2.0 | Web Worker messaging       |
| [wasm-feature-detect](https://github.com/GoogleChromeLabs/wasm-feature-detect) | 1.10.1  | Apache-2.0 | WebAssembly feature checks |

## API server (not shipped to browsers)

| Package                                                                                             | Version              | License           | Used for                               |
| --------------------------------------------------------------------------------------------------- | -------------------- | ----------------- | -------------------------------------- |
| [sharp](https://github.com/lovell/sharp)                                                            | 0.35.6               | Apache-2.0        | image conversion                       |
| [libvips](https://github.com/libvips/libvips) (prebuilt `@img/sharp-libvips-*`, dynamically linked) | 1.3.5 (libvips 8.18) | LGPL-3.0-or-later | image processing library used by sharp |
| [bullmq](https://github.com/taskforcesh/bullmq)                                                     | 6.7.10               | MIT               | job queue                              |
| [ioredis](https://github.com/redis/ioredis)                                                         | 6.1.0                | MIT               | Redis client                           |
| [fastify](https://github.com/fastify/fastify)                                                       | 5.12.8               | MIT               | HTTP server                            |
| [@fastify/multipart](https://github.com/fastify/fastify-multipart)                                  | 10.1.9               | MIT               | file uploads                           |
| [@fastify/rate-limit](https://github.com/fastify/fastify-rate-limit)                                | 11.3.0               | MIT               | requests per minute                    |
| [@fastify/cors](https://github.com/fastify/fastify-cors)                                            | 11.4.3               | MIT               | CORS                                   |

libvips is LGPL: it is used unmodified as a shared library, which the LGPL allows in a project
under another license. Its source is at https://github.com/libvips/libvips.

## Not used, on purpose

| Library               | Why                                                                                                                     |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| libheif-js            | LGPL-3.0 and HEVC patent questions. HEIC is decoded by the browser itself (Safari); other browsers will use the server. |
| gifsicle-wasm-browser | Bundles gifsicle (GPL-2.0). Static GIF output uses gifenc; animated GIF is handled by the server.                       |
| JPEG XL encoder       | About 500 KB gzipped of WebAssembly: JPEG XL output is handled by the server.                                           |
