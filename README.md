# ImgAlchemy

_Turn any image into any format. Private, instant, free._

**https://imgalchemy.com**

ImgAlchemy converts images between formats right in your browser: HEIC, WebP, AVIF, PNG, JPG,
GIF, TIFF, BMP, SVG, ICO, JPEG XL (reading) and more. Version 1 works entirely on your device:
files are never uploaded, there is no account, no ads and no cookie banner. It is available in
English, French, Spanish, German, Portuguese and Arabic.

Formats that need a server (camera RAW, PSD, PDF, HEIC outside Safari, JPEG XL output) are
announced as coming soon. The conversion API that handles them is in this repository
(`apps/api`) and is switched off in v1 (`NEXT_PUBLIC_CLOUD_ENABLED=false`); it will be enabled in
v2.

What changed in each version: [CHANGELOG.md](./CHANGELOG.md).

## For developers

### Stack

- **Web**: Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4
- **API**: Node.js 24 LTS, Fastify 5, zod 4
- **Shared**: `packages/formats` (format registry), `packages/types` (API types), `packages/config` (TS, ESLint, Prettier)
- **Tooling**: TypeScript 6 (strict), pnpm 12 workspaces, ESLint 9, Prettier, Vitest, Husky + commitlint

### Quick start

```bash
git clone https://github.com/ibrahim-ih/imgalchemy.git && cd imgalchemy
nvm use && corepack enable && pnpm install
cp .env.example .env
pnpm dev            # web → http://localhost:3000 · api → http://localhost:4000/v1/health
```

### Scripts

| Script                         | What it does                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| `pnpm dev`                     | Runs the web app (:3000) and the API (:4000) in watch mode                          |
| `pnpm build`                   | Builds every package (static site in `apps/web/out`, API bundle in `apps/api/dist`) |
| `pnpm lint`                    | ESLint on the whole repo (fails on warnings)                                        |
| `pnpm format` / `format:check` | Prettier write / check                                                              |
| `pnpm typecheck`               | `tsc --noEmit` in every package                                                     |
| `pnpm test`                    | Vitest unit and API integration tests                                               |

Deployment (Cloudflare Pages, static export): [`docs/deploy.md`](docs/deploy.md).

### Project structure

```
apps/
  web/        Next.js app
  api/        Fastify API (src/app.ts builds the app, src/server.ts listens)
packages/
  formats/    format registry, route() (local vs cloud) and detect() (magic bytes)
  types/      shared API types and error codes
  config/     tsconfig, ESLint and Prettier presets
```

### Conventions

- **Git Flow**: `develop` is the default branch; work happens on `feature/<issue>-<slug>` branches merged into `develop` by pull request; releases go through `release/<version>` into `main`, tagged `v<version>`.
- **Commits and PR titles** follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat(web): …`), checked by commitlint in a Git hook and in CI.
- **RTL-safe styles**: ESLint rejects physical Tailwind utilities (`ml-*`, `pr-*`, `left-*`…) in the web app; use logical ones (`ms-*`, `pe-*`, `start-*`).
- **Languages**: en (default, no URL prefix), fr, es, de, pt, ar (RTL), configured in `apps/web/i18n/config.ts`. UI strings live in `apps/web/messages/*.json`; `en.json` is the source of truth. Use `t('full.key')` from `useTranslations()` / `getTranslations()` without a namespace so `i18n:check` can find unused keys.
- **Install scripts**: pnpm only runs the build scripts of packages listed under `allowBuilds` in `pnpm-workspace.yaml`.

## License

[MIT](./LICENSE). Third-party libraries and codecs: [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md).
