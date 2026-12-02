# @imgalchemy/api

Fastify API, served under `/v1`: the "secure cloud" path for the conversions the browser can't
do (spec §7.3, §9). From the repo root: `pnpm --filter @imgalchemy/api dev` (:4000).

## Endpoints

| Endpoint                  | Body / params                                                | Response                                                                                     |
| ------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `GET /v1/health`          | —                                                            | `{ ok, version, queue: { waiting, active } }`                                                |
| `GET /v1/formats`         | —                                                            | what this server reads/writes, and its limits                                                |
| `POST /v1/convert`        | multipart: `file`, `to` (format id), `options` (JSON string) | `202 { jobId, expiresAt }`                                                                   |
| `GET /v1/jobs/:id`        | —                                                            | `{ id, status, progress, expiresAt, result?: { url, size, width, height, format }, error? }` |
| `GET /v1/jobs/:id/events` | —                                                            | SSE stream of the same object until the job ends                                             |
| `GET /v1/files/:token`    | signed token from `result.url`                               | the converted file (`attachment`)                                                            |
| `DELETE /v1/jobs/:id`     | —                                                            | `204`, files deleted now                                                                     |

Status: `queued | processing | done | error | expired`. Every error uses the shared format
`{ "error": { code, message, details? } }` with the codes of `@imgalchemy/types`.

## How it works

- `src/routes/convert.ts`: the upload is streamed to `STORAGE_LOCAL_DIR/<random uuid>/input`, then
  checked: real format from the magic bytes (`detect()` from `@imgalchemy/formats`), options
  validated against the registry (`src/lib/options.ts`), pixel count read from the header before
  any decoding (`MAX_PIXELS`), daily quota per hashed IP. Then the job is queued.
- `src/queue/`: BullMQ on Redis when `REDIS_URL` is set; otherwise an in-process queue with the
  same behaviour (local development, tests). `WORKER_CONCURRENCY` jobs at a time.
- `src/lib/convert.ts`: sharp, EXIF orientation applied, metadata removed unless `keepMetadata`,
  first frame only, `JOB_TIMEOUT_MS`. The input is deleted as soon as the job ends.
- `src/lib/capabilities.ts`: what this server can do, checked at startup (sharp/libvips formats,
  a HEIC sample, ImageMagick and LibRaw on the PATH). The prebuilt sharp binaries used in
  development have no HEIC, JPEG XL or PDF, and no native tools: the Docker image has them all.
  SVG is never rasterized here until it is sanitized; HEIC is input only.
- `src/lib/external.ts` + `src/lib/tools.ts`: ImageMagick 7 (PSD, BMP, ICO, TGA in; BMP, ICO,
  TGA out; GIF and palette PNG when libvips has no quantizer) and LibRaw (`dcraw_emu` → 16-bit TIFF
  → sharp) run with `execFile`, explicit coders (`psd:file`), timeouts, and the allow-list policy
  in `docker/imagemagick-policy.xml`.
- Results expire after `FILE_TTL_SECONDS` (1 h): downloads need an HMAC-signed token
  (`SIGNING_SECRET`), and a cleanup every 5 minutes deletes expired files.
- Limits (spec §10): `MAX_FILE_SIZE_MB`, `MAX_PIXELS`, `RATE_LIMIT_PER_MINUTE` per IP,
  `FREE_DAILY_QUOTA` per hashed IP and day (Redis when available).
- Privacy (spec §11): logs never contain file names, raw IPs or download tokens; IPs are hashed
  with a daily salt.

## Docker (all codecs)

`docker compose -f docker/docker-compose.yml up --build` runs the API with Redis on :4000.
The image (`docker/api.Dockerfile`) compiles libvips 8.18.8 with libheif (HEIC decoding, no HEVC
encoder), libjxl and PDFium, builds sharp against it, adds ImageMagick (hardened) and LibRaw's
tools, and runs as a non-root user on a read-only filesystem. CI builds it and runs
`docker/smoke-test.sh` (every codec, output magic bytes, hardening checks). Licenses and the
reasons for what is left out (x265, poppler, libimagequant): `THIRD_PARTY_LICENSES.md`.

## Development

- `src/env.ts` validates environment variables with zod (see `.env.example`).
- `src/app.ts` builds the app without listening, so tests use `app.inject()`.
- Tests: `pnpm test` (in-process queue). With a Redis available, `REDIS_URL_TEST=redis://localhost:6379 pnpm test`
  also runs the integration tests against BullMQ (CI does).
- `pnpm build` bundles to `dist/server.js` with esbuild (workspace packages are bundled in, npm
  dependencies stay external); `pnpm start` runs it.
