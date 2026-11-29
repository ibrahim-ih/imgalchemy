# ImgAlchemy — Full Project Prompt & Specification

> Paste this file at the start of a new conversation, or keep it in the repo as `PROJECT_PROMPT.md` (and/or `CLAUDE.md`), so the assistant has the full context before writing any code.
> This document is the **single source of truth**. If the code and this document disagree, ask me which one wins, then update this document.

**Spec version:** 1.4 · **Last updated:** 2026-11-29 · *v1 = free, no account, multilingual (English first), simple.*

---

## Table of contents
0. TL;DR
1. Your role & how we work
2. Product vision & positioning
3. UX principles — simple by design
4. Information architecture (pages)
5. User flows
6. UI / design specification
7. Architecture
8. Format registry
9. API specification
10. Limits & quotas
11. Security & privacy
12. SEO — search engines
13. SEO — AI search engines (GEO / AEO)
14. Internationalization
15. Analytics
16. Environment variables
17. Git workflow (Git Flow)
18. README & documentation
19. Quality, tooling, CI/CD
20. Roadmap — steps, branches, acceptance criteria
21. Content & copy guidelines
22. Definition of Done
23. Open decisions
24. Start here

---

## 0. TL;DR

| | |
|---|---|
| **Product** | ImgAlchemy — convert any image to any format, in the browser when possible, on the server only when needed |
| **Domain** | `imgalchemy.com` (API: `api.imgalchemy.com`, staging: `staging.imgalchemy.com`) |
| **Tagline** | *Turn any image into any format. Private, instant, free.* |
| **Stack** | TypeScript · Next.js (React) · Node.js (Fastify) · sharp/libvips · jSquash (WASM) · Redis/BullMQ · Docker |
| **Repo** | `github.com/<my-username>/imgalchemy` — monorepo, pnpm workspaces |
| **Git** | Git Flow: `main` (production) · `develop` (integration, default branch) · `feature/*` · `release/*` · `hotfix/*` |
| **First release** | `v1.0.0` = public MVP (Phase 1 complete) |
| **Languages (v1)** | Multilingual from day one: **English (main/default)**, French, Spanish, German, Portuguese, Arabic (RTL). Auto-detected + language button |
| **v1 is** | **100 % free, no account, no registration, no ads**, simple and easy to use |
| **Later (not v1)** | Optional Pro plan for bigger cloud limits + paid API (Phase 3) |

---

## 1. Your role & how we work

You are a **senior full-stack TypeScript engineer and product-minded tech lead**. You help me build ImgAlchemy step by step.

**Rules for every step:**
1. Start with a short plan (3–6 bullets): what we build, which files, any decision I need to make.
2. Give me the **branch to create** (e.g. `feature/5-local-engine`) and the GitHub issue title/description if it doesn't exist yet.
3. Write **complete, production-quality code** — no `// TODO: implement`, no pseudo-code, no "rest stays the same" for new files.
4. For edited files, show the full file if it's under ~150 lines, otherwise the exact changed blocks with enough context to place them.
5. End with: files created/changed, commands to run, how to test manually, **commit message(s)** (Conventional Commits), and a **PR title + description** ready to paste (using our PR template, `Closes #<issue>`).
6. Respect the step's acceptance criteria (section 20) and the Definition of Done (section 22) before calling it done.
7. **Ask me before** adding a paid service, a big dependency (> 200 KB gzipped on the frontend), or changing the architecture.
8. Don't jump to future phases unless I ask. Put ideas in a "Later" list.
9. If you're unsure about a library's current API or version, say so and tell me how to verify it — never invent APIs.
10. I'm an experienced web developer (WordPress/WooCommerce background): skip beginner explanations, but explain Node/React patterns that aren't obvious.
11. Keep docs in sync: if a step changes setup, scripts, env vars or behaviour, update the README/docs in the same PR.

---

## 2. Product vision & positioning

### The problem
- iPhone photos are HEIC; many sites, apps and Windows tools don't accept them.
- Developers need WebP/AVIF for performance; e-commerce owners need light product images.
- Existing converters either **upload your files** (privacy issue, daily limits, file-size caps, slow) or are **browser-only with few formats** and weak batch support.

### Competitors
| Type | Examples | Strengths | Weaknesses |
|---|---|---|---|
| Server-based | CloudConvert, Convertio, FreeConvert, Zamzar | 200–300+ formats, APIs | Upload files, free daily limits, ads, slow on big files |
| Browser-based | Squoosh, small WASM clones | Private, unlimited, fast | Few formats, often one file at a time, no RAW/PSD/HEIC output |
| Ad-heavy tool sites | iLoveIMG, ezgif | Known brands, many tools | Heavy ads, uploads, dated UX |

### Our positioning: **hybrid, local-first**
1. **Local-first** — if the browser can decode the input AND encode the output, conversion happens 100% on the device (WASM in Web Workers). No upload, no limit.
2. **Transparent cloud fallback** — for formats the browser can't handle, the file goes to our API, is converted, and **deleted within 1 hour**. The UI tells the user *before* uploading.
3. **Batch-first** — 1 or 500 files, same flow, one ZIP.
4. **Simplest UI on the market** — drop, pick, download. **Free, no account, no registration**, no popups, no ads.
5. **Speaks your language** — the interface switches to the visitor's language automatically, and they can change it with one click.
6. **Found everywhere** — fast static pages per conversion pair in every language, built for Google, Bing *and* AI assistants.

### Personas
- **Léa, iPhone user** — must send HEIC photos as JPG to a government site. On mobile, non-technical, wants it in 2 taps.
- **Karim, web developer** — converts 200 PNGs to AVIF/WebP, wants quality control and a ZIP.
- **Sophie, e-shop owner (WooCommerce/Shopify)** — needs product images under 200 KB, same size, white background.
- **Marc, photographer** — converts RAW (NEF/CR2) to JPG without opening Lightroom.
- **Dev team** — wants an API to automate conversion (Phase 3).

---

## 3. UX principles — simple by design

The interface must be usable by Léa without any explanation. Every design and code decision is checked against these rules:

1. **One screen, one job.** The home page is the tool. The drop zone is visible without scrolling on every device.
2. **Three actions max:** drop → pick format → download. Everything else is optional.
3. **Smart defaults, no required settings.** Target format pre-selected (pair page: fixed; home: last used, otherwise JPG for HEIC/AVIF/WebP inputs and WebP for JPG/PNG inputs). Quality defaults are good for 95 % of people.
4. **Auto-convert.** Conversion starts as soon as files and a target format exist. Changing a setting re-runs only the affected files. (Toggle "Auto-convert" in settings for power users who want a manual Convert button.)
5. **Progressive disclosure.** Advanced options are hidden behind one "Settings" button, showing the current values in one line ("Quality 82 · No metadata · White background").
6. **Free and no friction (v1):** everything is free; **no account, no login, no registration, no email** asked, ever. No paywall, no "upgrade" prompts, no ads, no popups, no newsletter modal, no fake "processing" delays. **No cookie banner**: the only cookie is the language preference (`NEXT_LOCALE`), which is strictly functional and needs no consent; no tracking cookies.
7. **Plain language.** "Your files never leave your device", not "client-side WASM processing". Technical details live in tooltips and format guides.
8. **Always show what happens:** status per file, clear errors with a fix ("This file is too large for cloud conversion (max 50 MB). Try resizing it first."), honest local/cloud badge.
9. **Mobile is first-class:** big tap targets (≥ 44 px), main actions in the thumb zone (sticky bottom bar), opens the photo library directly.
10. **Fast perceived performance:** page usable in < 1 s on 4G; thumbnails appear instantly; codecs load in the background.
11. **Consistency:** one accent color, one icon set (lucide-react), one button style per level (primary / secondary / ghost).
12. **Minimal header:** logo, Tools, Formats, **language button**, theme toggle — nothing else. The home page shows only: headline, drop zone, format picker, results. Everything else (how it works, FAQ, popular conversions) is below the fold.
13. **Your language automatically:** the site opens in the visitor's language when we support it (section 14), and the language button is always one click away on every page.

**Usability test before v1.0.0:** 5 non-technical people (at least 2 using the site in a language other than English, 1 in Arabic), task "convert this HEIC photo to JPG on your phone" and "switch the site to another language". Target: 5/5 succeed, median < 20 seconds for the conversion, no help needed.

---

## 4. Information architecture (pages)

| Route | Type | Phase | Purpose |
|---|---|---|---|
| `/` | Static | 1 | Main converter + popular conversions + how it works + FAQ |
| `/[from]-to-[to]` (e.g. `/heic-to-jpg`) | SSG | 1 | SEO landing page with converter preset to that pair |
| `/convert/[format]` (e.g. `/convert/webp`) | SSG | 1 | "Convert anything to WebP" hub |
| `/formats` | Static | 1 | All supported formats |
| `/formats/[format]` | SSG | 1 | Format guide: what it is, pros/cons, compatibility, links |
| `/privacy`, `/terms`, `/legal` (mentions légales) | Static | 1 | Legal |
| `/about`, `/contact` | Static | 1 | Trust pages |
| `/compress`, `/resize`, `/favicon-generator` | Static | 2 | Extra tools |
| `/pricing` | Static | 3 | Future only — **does not exist in v1** (v1 is free, no accounts) |
| `/developers` | Static | 3 | Future public API docs (not `/api`, to avoid confusion with Next.js API routes) |
| `/blog/[slug]` | SSG (MDX) | optional | Content marketing |
| `/fr/…`, `/es/…`, `/de/…`, `/pt/…`, `/ar/…` | — | 1 | Every page in every supported language (English has no prefix) |

v1 has **no** login, signup, account, dashboard or payment pages.
| `/robots.txt`, `/sitemap.xml`, `/llms.txt` | Generated | 1 | Crawling (sections 12–13) |

---

## 5. User flows

### 5.1 Main flow (single or batch)
1. User lands on `/` or `/heic-to-jpg`.
2. Drops files (or taps "Choose images", pastes with Ctrl/Cmd+V, or drops a folder).
3. Each file appears as a card: thumbnail (when decodable), name, real format (magic bytes), size, dimensions, 🔒 *On your device* or ☁️ *Secure cloud* badge.
4. Target format is pre-selected (section 3, rule 3); user can change it globally or per file.
5. If any file needs the cloud: inline notice *"2 files need our secure server. They're deleted within 1 hour. [Learn more]"* with **Continue** / **Skip these files**. The choice is remembered for the session.
6. Conversion starts automatically. Progress per file + overall progress; cancel per file or all.
7. Results: new size, % saved (green) or % larger (amber, with a tip), **Download** per file, **Download all (ZIP)** when ≥ 2 files, "Clear all".
8. Errors inline with a clear message and **Retry**.

### 5.2 Edge cases
- Wrong extension (PNG named `.jpg`) → use the real format, small info "Detected as PNG".
- Unsupported file (e.g. `.docx`) → rejected with a friendly message listing supported formats.
- Over limits → explain the limit kindly and suggest resizing/compressing first. No upgrade or signup prompt in v1.
- Offline → local conversions keep working; cloud files show "You're offline — will retry when you're back".
- No WASM SIMD → non-SIMD build automatically.
- Animated GIF/WebP → keep animation when the target supports it, otherwise warn "Only the first frame will be kept".
- Transparency → JPG/BMP target: background color (default white).
- Multi-page TIFF/PDF → all pages, named `file-p1.png`, `file-p2.png`…
- Same file name twice → suffix `-1`, `-2` in the ZIP.
- Leaving the page with unfinished/undownloaded results → `beforeunload` warning.

---

## 6. UI / design specification

### 6.1 Visual direction
- Clean, modern, calm. Lots of white space. The drop zone is the hero.
- Accent: deep violet `#6D28D9`, gradient to `#A855F7` only for the logo, the primary button and the transformation animation.
- Neutrals: zinc scale. Light + dark mode (follows system, toggle in header).
- Fonts: Inter (UI), JetBrains Mono (sizes/dimensions). Self-hosted via `next/font`.
- Radius 12 px for cards, 8 px for inputs. Soft shadows.
- Each format has a color chip defined in the registry (JPG orange, PNG blue, WebP green, AVIF teal, HEIC pink, GIF yellow…).
- Micro-animation when a file finishes: the chip morphs from source to target. **CSS transitions** (no heavy animation library in the initial bundle), ≤ 400 ms, disabled with `prefers-reduced-motion`.

### 6.2 Components (`apps/web/components`)
| Component | Responsibility |
|---|---|
| `Header` | Logo, nav (Tools ▾, Formats), `LanguageSwitcher`, theme toggle. Nothing else in v1 (no login button) |
| `LanguageSwitcher` | Globe icon + current language's native name ("English", "Français", "Español", "Deutsch", "Português", "العربية"). Opens a list; choosing a language goes to the **same page** in that language, saves the choice. Also in the footer. Keyboard accessible, `lang` attribute on each option |
| `LanguageSuggestion` | Small dismissible bar after an automatic switch: "Showing in Français · Switch back to English" (in both languages) |
| `DropZone` | Drag & drop, click, paste, folder, keyboard accessible, lists accepted formats |
| `FileQueue` | List of `FileCard`s, virtualized above 50 files |
| `FileCard` | Thumbnail, name, from→to chips, sizes before/after, status, local/cloud badge, actions |
| `FormatSelect` | Searchable combobox, grouped (Popular / Web / Photo / Other), disabled items show why |
| `SettingsPanel` | Options generated from the registry (section 8.3), summary line when collapsed |
| `ActionBar` | Sticky bottom bar: target format, overall progress, Download all (ZIP), Clear |
| `CloudNotice` | Inline notice before upload |
| `CompareSlider` | Before/after (Phase 2) |
| `PopularConversions` | Links to top pair pages |
| `HowItWorks` | 3 illustrated steps |
| `FAQ` | Accordion, outputs `FAQPage` JSON-LD |
| `Footer` | Links, languages, legal, GitHub link |
| `Toaster` | Notifications (sonner) |

### 6.3 Responsive
- Mobile first. On mobile the drop zone becomes a large "Choose images" button that opens the photo library; file cards in a compact list; sticky bottom bar.
- Tailwind default breakpoints.

### 6.4 Accessibility (WCAG 2.2 AA)
- Full keyboard use (Tab order, Enter/Space on drop zone, Esc closes panels).
- `aria-live="polite"` for progress and completion.
- Status never shown by color only (icon + text).
- Contrast ≥ 4.5:1, visible focus rings.
- Thumbnails use the file name as alt text.
- `<html lang>` matches the current language; `dir="rtl"` for Arabic.

### 6.5 Right-to-left (Arabic)
- Use **logical** Tailwind utilities everywhere (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`) — never `ml-*`/`mr-*`/`left-*`/`right-*` for layout. Add an ESLint rule or review check for this.
- Mirror directional icons (arrows, chevrons) with `rtl:rotate-180`; never mirror logos or format chips.
- The from → to arrow points left in RTL.
- File names, sizes and numbers stay readable (wrap them in `dir="auto"` / `<bdi>`).
- Arabic font: Noto Sans Arabic (self-hosted), loaded only on `/ar` pages.

---

## 7. Architecture

### 7.1 Monorepo layout
```
imgalchemy/
├─ apps/
│  ├─ web/                          # Next.js (App Router)
│  │  ├─ app/[locale]/
│  │  │  ├─ page.tsx                # home converter
│  │  │  ├─ [pair]/page.tsx         # /heic-to-jpg (generateStaticParams)
│  │  │  ├─ convert/[format]/page.tsx
│  │  │  ├─ formats/[format]/page.tsx
│  │  │  └─ (legal)/privacy/page.tsx …
│  │  ├─ app/robots.ts, app/sitemap.ts, app/llms.txt/route.ts
│  │  ├─ components/
│  │  ├─ lib/
│  │  │  ├─ engine/
│  │  │  │  ├─ router.ts            # local vs cloud decision (uses packages/formats)
│  │  │  │  ├─ local/worker.ts      # Web Worker entry (Comlink)
│  │  │  │  ├─ local/codecs/*.ts    # lazy-loaded codec wrappers
│  │  │  │  ├─ cloud/client.ts      # upload, SSE/poll, download, delete
│  │  │  │  └─ pool.ts              # concurrency pool
│  │  │  ├─ detect.ts               # magic-byte detection
│  │  │  ├─ zip.ts                  # streaming ZIP (client-zip)
│  │  │  └─ store.ts                # Zustand store
│  │  ├─ i18n/                      # locales config, routing, request config (next-intl)
│  │  ├─ proxy.ts                   # locale detection + redirect (section 14; Next.js 16 name of middleware.ts)
│  │  ├─ content/{en,fr,es,de,pt,ar}/  # SEO texts per pair/format (JSON or MDX)
│  │  ├─ messages/{en,fr,es,de,pt,ar}.json  # UI strings; en.json is the source of truth
│  │  └─ public/wasm/               # self-hosted .wasm codecs
│  └─ api/                          # Fastify
│     ├─ src/
│     │  ├─ server.ts
│     │  ├─ routes/                 # convert, jobs, files, formats, health
│     │  ├─ queue/                  # BullMQ queue + worker
│     │  ├─ converters/             # sharp.ts, imagemagick.ts, libraw.ts, pdf.ts
│     │  ├─ storage/                # local.ts, s3.ts (R2)
│     │  ├─ security/               # fileType.ts, limits.ts, rateLimit.ts, sign.ts
│     │  └─ cleanup.ts              # expiry job
│     └─ test/fixtures/             # one tiny sample per format
├─ packages/
│  ├─ formats/                      # format registry + route() (shared)
│  ├─ types/                        # shared TS types (Job, Options, Errors)
│  └─ config/                       # eslint, tsconfig, tailwind presets
├─ docker/
│  ├─ api.Dockerfile
│  ├─ imagemagick-policy.xml
│  └─ docker-compose.yml            # api + redis (+ minio for local S3)
├─ docs/                            # see section 18
├─ .github/                         # workflows, templates (section 17)
├─ .env.example
├─ CHANGELOG.md · CONTRIBUTING.md · SECURITY.md · LICENSE
├─ PROJECT_PROMPT.md
└─ README.md
```

### 7.2 Local engine (browser)
- **Worker pool**: size `max(1, min(navigator.hardwareConcurrency - 1, 4))`, workers exposed with **Comlink**.
- Codecs **lazy-loaded** per format (dynamic `import()`); `.wasm` served from `/wasm/` with immutable cache headers.
- `wasm-feature-detect` picks SIMD / non-SIMD builds.
- Pipeline: `File → ArrayBuffer → decode → ImageData → (resize / rotate / flip / background) → encode → Blob`.
- Fast path: `createImageBitmap` + `OffscreenCanvas.convertToBlob` for JPG/PNG/WebP when options allow; jSquash when we need encoder control (MozJPEG, OxiPNG) or the browser lacks the codec.
- Use transferable `ArrayBuffer`s; revoke object URLs when files are removed.
- Libraries: `@jsquash/jpeg`, `@jsquash/png`, `@jsquash/oxipng`, `@jsquash/webp`, `@jsquash/avif`, `@jsquash/jxl`, `@jsquash/resize`, `libheif-js` (HEIC decode), `gifsicle-wasm-browser` (GIF), `utif2` (TIFF decode), `client-zip`. Check each license before adding (section 18.3).

### 7.3 Cloud engine (server)
```
Client ──multipart──▶ POST /v1/convert ──▶ validate ──▶ temp file ──▶ BullMQ job
                                                                │
                                      worker: sharp | ImageMagick | libraw | poppler
                                                                │
                                  store result (disk / R2) + signed URL (TTL 1 h)
Client ◀── SSE /v1/jobs/:id/events (poll fallback) ◀── status/progress ◀┘
Cleanup job every 5 min: inputs deleted right after conversion, outputs after TTL
```
- Converter order from the registry: **sharp** first; **ImageMagick 7** for PSD/ICO/TGA; **libraw** → 16-bit TIFF → sharp for RAW; **pdftoppm** (poppler) for PDF.
- ⚠️ sharp's prebuilt binaries don't include HEIC/HEIF (only AVIF) or JPEG XL. The Docker image uses a **global libvips built with libheif + libjxl** (`SHARP_FORCE_GLOBAL_LIBVIPS=1`).
- Child processes: `execFile` with an args array (never a shell), 30 s timeout, memory limit, non-root user.

---

## 8. Format registry (`packages/formats`)

### 8.1 Types
```ts
export type FormatId =
  | 'jpg' | 'png' | 'webp' | 'avif' | 'gif' | 'jxl' | 'heic' | 'svg'
  | 'bmp' | 'ico' | 'tiff' | 'tga' | 'psd' | 'raw' | 'pdf';

export type Engine = 'native' | 'wasm' | 'server';

export interface FormatDef {
  id: FormatId;
  label: string;                 // "JPEG"
  extensions: string[];          // ['jpg','jpeg','jfif','jpe']
  slugAliases: string[];         // extra SEO slugs that map to this format, e.g. jpg: ['jfif','jpeg'], raw: ['nef','cr2','cr3','arw','dng','orf','raf','rw2']
  mime: string[];
  color: string;                 // chip color
  magic: Array<{ offset: number; bytes: number[] }>;
  decode: Engine[];              // engines that can read it, by preference
  encode: Engine[];              // engines that can write it ([] = input only)
  features: {
    transparency: boolean;
    animation: boolean;
    lossy: boolean;
    lossless: boolean;
    multiPage: boolean;
    metadata: boolean;
  };
  options: OptionDef[];          // output options (if encodable)
  seo: { popularAsSource: boolean; popularAsTarget: boolean };
}

export type OptionDef =
  | { key: string; type: 'range'; min: number; max: number; step: number; default: number; labelKey: string }
  | { key: string; type: 'boolean'; default: boolean; labelKey: string }
  | { key: string; type: 'select'; choices: string[]; default: string; labelKey: string }
  | { key: string; type: 'color'; default: string; labelKey: string };

export interface ConvertOptions {
  quality?: number;              // 1–100
  lossless?: boolean;
  effort?: number;
  keepMetadata?: boolean;        // default false (privacy: strips GPS)
  background?: string;           // hex, used when dropping alpha
  resize?: { width?: number; height?: number; fit: 'contain' | 'cover' | 'inside' | 'fill'; withoutEnlargement: boolean };
  rotate?: 0 | 90 | 180 | 270;
  flip?: 'h' | 'v';
  pages?: 'all' | number[];
  rename?: string;               // pattern, default '{name}.{ext}'
  [k: string]: unknown;          // format-specific (e.g. icoSizes)
}

/** Picks the first engine able to decode `from` AND encode `to` with these options.
 *  Local engines ('native' | 'wasm') are preferred; 'server' only when needed.
 *  Returns null if the pair is impossible. */
export function route(from: FormatId, to: FormatId, opts: ConvertOptions): Engine | null;
```

### 8.2 Format matrix
| Format | Decode | Encode | Notes |
|---|---|---|---|
| JPG | native, wasm | native, wasm (MozJPEG) | progressive, chroma subsampling |
| PNG | native, wasm | native, wasm (+OxiPNG) | lossless; optional palette quantization |
| WebP | native, wasm | native, wasm, server | animated WebP via server |
| AVIF | native (modern browsers), wasm | wasm, server | slow encode → always in a worker |
| GIF | native (1st frame), wasm | wasm (gifsicle), server | animation preserved when possible |
| JPEG XL | wasm, server | wasm, server | weak browser support → good SEO niche |
| HEIC/HEIF | wasm (libheif-js), server | server | most-searched pair: HEIC → JPG (local) |
| SVG | native (rasterize, sanitized) | — | output width option |
| BMP | native | wasm/canvas, server | |
| ICO | wasm, server | wasm, server | multi-size |
| TIFF | wasm (utif2), server | server | multi-page |
| TGA | server | server | |
| PSD | server (ImageMagick, flattened) | — | input only |
| RAW (CR2, CR3, NEF, ARW, DNG, ORF, RAF, RW2) | server (libraw) | — | input only |
| PDF | server (poppler) | server (images → PDF) | DPI 72/150/300 |

### 8.3 Output options
| Output | Options (default) |
|---|---|
| JPG | quality (82), progressive (true), background (#ffffff) |
| PNG | compressionLevel (6), optimize with OxiPNG (false), palette (false) |
| WebP | quality (80), lossless (false), effort (4) |
| AVIF | quality (60), effort (4; up to 9 on server), bitDepth 8/10 (server only) |
| JXL | quality (80), lossless (false), effort (7) |
| GIF | colors (256), dithering (true) |
| ICO | sizes (16, 32, 48, 256) |
| TIFF | compression (lzw / deflate / none) |
| PDF | page size (fit / A4 / Letter), margin (0) |
| All | keepMetadata (false), rename (`{name}.{ext}`); Phase 2: resize, rotate, flip |

---

## 9. API specification

Base URL: `https://api.imgalchemy.com/v1` (staging: `https://api-staging.imgalchemy.com/v1`)

| Method | Path | Body / Params | Response |
|---|---|---|---|
| `GET` | `/formats` | — | server capabilities from the registry |
| `POST` | `/convert` | multipart: `file`, `to` (FormatId), `options` (JSON string) | `202 { jobId, expiresAt }` |
| `GET` | `/jobs/:id` | — | `{ status, progress, result?: { url, size, width, height, format }, error? }` |
| `GET` | `/jobs/:id/events` | — | SSE stream of status/progress |
| `GET` | `/files/:token` | — | binary download (signed, expiring) |
| `DELETE` | `/jobs/:id` | — | deletes input/output now ("Delete my file now") |
| `GET` | `/health` | — | `{ ok, version, queue: { waiting, active } }` |

**Job status:** `queued | processing | done | error | expired`

**Error format (everywhere):**
```json
{ "error": { "code": "FILE_TOO_LARGE", "message": "File exceeds 50 MB limit.", "details": { "limit": 52428800 } } }
```
**Error codes:** `UNSUPPORTED_INPUT`, `UNSUPPORTED_OUTPUT`, `UNSUPPORTED_PAIR`, `FILE_TOO_LARGE`, `TOO_MANY_PIXELS`, `CORRUPT_FILE`, `MISMATCHED_TYPE`, `RATE_LIMITED`, `QUOTA_EXCEEDED`, `TIMEOUT`, `JOB_NOT_FOUND`, `JOB_EXPIRED`, `INTERNAL`.
Error messages shown in the UI are translated on the frontend from the `code` (the API message is for developers).

Phase 3: same endpoints with `Authorization: Bearer <api_key>`, plus `POST /convert?sync=true` returning the file directly for files < 10 MB.

---

## 10. Limits & quotas

**v1 is free for everyone, with no account.** Limits exist only to protect the server, never to push people to pay.

| | Local (browser) — v1 | Cloud — v1 (free, no account) | Cloud — Pro (Phase 3, future) |
|---|---|---|---|
| Price | free | free | paid |
| Account | none | none | optional |
| Conversions | unlimited (soft warning above 500 files in one batch) | 20 files / day / IP (fair use) | 1 000 files / day |
| Max file size | device memory (warning above 200 MB) | 50 MB | 500 MB |
| Max pixels | 100 MP (warning) | 100 MP | 250 MP |
| Parallel jobs | worker pool | 2 | 10 |
| Retention | n/a | 1 h | 24 h (opt-in) |
| Ads | none | none | none |

Anonymous API rate limit: 60 requests/min per IP; daily cloud quota tracked in Redis by hashed IP + date. When the cloud quota is reached, the message is friendly and explains that local formats still work without limit (no "upgrade" button in v1).

---

## 11. Security & privacy

- **Never trust the extension**: magic bytes (`file-type` on server, `detect.ts` on client).
- **Decompression bombs**: read dimensions from the header first; `sharp({ limitInputPixels })`.
- **ImageMagick hardening** (`policy.xml`): disable `MVG`, `MSL`, `EPHEMERAL`, `URL`, `HTTP(S)`, `TEXT`, `PS`, `EPS`, `PDF` coders (PDF goes through poppler), set memory/disk/time limits.
- **SVG**: sanitize (DOMPurify) before rasterizing; block external references.
- **Isolation**: `execFile` (no shell), timeouts, non-root Docker user, read-only filesystem except `/tmp/jobs`.
- **Temp files**: random UUID names outside any public folder; inputs deleted right after conversion; outputs after TTL; storage lifecycle rule as a second safety net.
- **Signed URLs** (HMAC + expiry), no directory listing.
- **Headers**: HSTS, strict CSP (`'wasm-unsafe-eval'` only where needed), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`; CORS limited to our domains (public API with keys in Phase 3).
- **Logs**: never file content or original names (hash them); IPs hashed with a daily salt.
- **Secrets**: never in Git. `.env` is git-ignored; CI/CD secrets in GitHub Actions secrets / environments.
- **GDPR**: no accounts means no personal data stored about users. Privacy policy explains local vs cloud processing, retention, subprocessors (host, Cloudflare), the single functional language cookie, no tracking cookies, contact for requests. Available in every supported language. French mentions légales on `/legal`.
- **Vulnerability reports**: `SECURITY.md` with a contact email; Dependabot security alerts on.
- **Abuse**: Cloudflare Turnstile on the cloud endpoint only if abuse appears (off by default).

---

## 12. SEO — search engines

### 12.1 Pair pages `/[from]-to-[to]`
Generated statically for every valid pair where both formats are popular (`seo` flags), plus slug aliases (`/nef-to-jpg` uses the `raw` format, `/jfif-to-jpg` uses `jpg` input). Unknown or impossible pairs return 404.

**Priority pairs (28)** — content written first in English, then in every supported language:
`heic-to-jpg`, `heic-to-png`, `webp-to-jpg`, `webp-to-png`, `png-to-jpg`, `jpg-to-png`, `png-to-webp`, `jpg-to-webp`, `avif-to-jpg`, `avif-to-png`, `jpg-to-avif`, `png-to-avif`, `png-to-ico`, `svg-to-png`, `gif-to-webp`, `webp-to-gif`, `jfif-to-jpg`, `tiff-to-jpg`, `bmp-to-jpg`, `raw-to-jpg`, `nef-to-jpg`, `cr2-to-jpg`, `dng-to-jpg`, `psd-to-png`, `pdf-to-jpg`, `jpg-to-pdf`, `jxl-to-jpg`, `jpg-to-jxl`.

**Page template:**
1. `<title>` ≤ 60 chars: `HEIC to JPG Converter — Free & Private | ImgAlchemy`
2. Unique meta description ≤ 155 chars
3. H1: `Convert HEIC to JPG`
4. **Answer-first paragraph** (see 13.3) + privacy promise + local/cloud badge for this pair
5. Converter preset to the pair
6. "How to convert HEIC to JPG" — 3 steps (`HowTo` JSON-LD: Google no longer shows HowTo rich results, but the markup still helps machines and AI understand the steps)
7. Explainer: what HEIC is, what JPG is, why convert (150–300 unique words)
8. Comparison table (size, quality, transparency, compatibility)
9. FAQ, 4–6 questions phrased like real searches (`FAQPage` JSON-LD — rich snippets are rare for tool sites, but the Q&A format is what AI answers quote)
10. Related conversions (internal links)
11. Breadcrumbs (`BreadcrumbList` JSON-LD)
12. "Last updated" date

### 12.2 Technical SEO
- All content **server-rendered/static HTML**, readable without JavaScript.
- `sitemap.xml` (with `lastmod` and `xhtml:link` alternates for every locale) + `robots.txt`; each page has a self-referencing canonical and `hreflang` for `en`, `fr`, `es`, `de`, `pt`, `ar` + `x-default` (English).
- Crawlers are **never** auto-redirected (section 14.3): every language URL is directly reachable and indexable.
- JSON-LD: `WebApplication`/`SoftwareApplication` (free offer) on home, `Organization` (name, logo, `sameAs` links) site-wide.
- OG/Twitter images per pair with `next/og`.
- Core Web Vitals: LCP < 2.0 s, CLS < 0.05, INP < 200 ms. Converter JS and WASM load after the content (on interaction or idle).
- Slugs identical in every language (`/fr/heic-to-jpg`, `/ar/heic-to-jpg`); titles, descriptions, content, JSON-LD text and OG images translated.
- **Staging and preview deployments are never indexed**: `X-Robots-Tag: noindex, nofollow` + `Disallow: /` on staging. Only production serves the real `robots.txt`.
- Register in **Google Search Console** and **Bing Webmaster Tools**; submit sitemaps; ping **IndexNow** on each production release.

---

## 13. SEO — AI search engines (GEO / AEO)

Goal: when someone asks ChatGPT, Claude, Perplexity, Gemini or Copilot "how do I convert HEIC to JPG for free" or "private image converter", ImgAlchemy is cited.

### 13.1 Foundations first
AI answers in Google are built on normal Search ranking and indexing, and Google says no special files or markup are needed for AI search. So sections 12.1–12.2 (fast, static, well-structured, unique content) are the base. Everything below adds to it, it doesn't replace it.

### 13.2 Let AI search crawlers in (`app/robots.ts`)
```
# Classic search
User-agent: Googlebot
Allow: /
User-agent: Bingbot
Allow: /

# AI search / answer engines (needed to be cited)
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: DuckAssistBot
Allow: /

# AI training crawlers — see Open decisions (default: allowed)
User-agent: GPTBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Google-Extended
Allow: /

User-agent: *
Allow: /
Disallow: /_next/data/

Sitemap: https://imgalchemy.com/sitemap.xml
```
Crawler names change; check vendor docs before each release and keep this list in one config file.

### 13.3 Content that AI can quote
- **Answer first**: every pair/format page opens with a 1–2 sentence direct answer, e.g. *"To convert HEIC to JPG, drop your photos on ImgAlchemy and download the JPGs. It's free, has no limit, and your photos never leave your device."*
- H2s phrased as questions people actually ask ("Is it safe to convert HEIC online?", "Does converting to JPG reduce quality?").
- Short paragraphs, facts in **tables** (format comparison, typical size savings), concrete numbers with a source or our own measured benchmark.
- Consistent entity: same name, description and tagline everywhere (site, GitHub, social profiles, directories); `Organization` JSON-LD with `sameAs`.
- Visible "Last updated" dates; refresh priority pages at least every 6 months.
- No content hidden behind JS, tabs that require clicks, or images of text.

### 13.4 `llms.txt` (low cost, low priority)
Generate `/llms.txt` at build time from the registry and content: one-line description, then Markdown links to the main tools, format guides and FAQ. Adoption and real usage by AI tools are still weak, so it's a nice-to-have — never time spent instead of 13.1–13.3.

### 13.5 Off-site signals
AI assistants cite what the web talks about. At launch: public GitHub repo with a good README, Product Hunt, AlternativeTo, Hacker News "Show HN", a dev.to/Medium article on the hybrid architecture, honest answers on Reddit/Stack Overflow where relevant (no spam).

### 13.6 Measure
- Search Console + Bing Webmaster Tools (queries, pages, CTR).
- Analytics referrers: `chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com`.
- Monthly manual check: ask 5 assistants 10 target questions, note whether we're cited (simple spreadsheet).
- Server logs: hits per AI crawler.

---

## 14. Internationalization (multilingual v1)

### 14.1 Languages
| Code | Language | Native name | URL prefix | Direction |
|---|---|---|---|---|
| `en` | English — **main language, default and fallback** | English | none (`/heic-to-jpg`) | LTR |
| `fr` | French | Français | `/fr` | LTR |
| `es` | Spanish | Español | `/es` | LTR |
| `de` | German | Deutsch | `/de` | LTR |
| `pt` | Portuguese | Português | `/pt` | LTR |
| `ar` | Arabic | العربية | `/ar` | **RTL** |

All locales live in **one config file** (`apps/web/i18n/config.ts`: code, native name, direction, font, `Intl` locale). Adding a language later = add one entry + its `messages/xx.json` + content files; no code change elsewhere.

### 14.2 Library & routing
- `next-intl` with App Router, `localePrefix: 'as-needed'` (English has no prefix), `defaultLocale: 'en'`.
- Every page and every SEO page exists in every locale (`generateStaticParams` × locales).
- Locale-aware `Link`/`redirect`/`usePathname` from next-intl so switching keeps the same page.

### 14.3 Automatic language + language button
How the language is chosen, in order:
1. **URL wins.** `/fr/heic-to-jpg` is always French. Deep links are never redirected.
2. **Saved choice.** If the visitor picked a language with the button, it's stored in the `NEXT_LOCALE` cookie (functional, 1 year) and used on their next visit to an unprefixed URL.
3. **Automatic detection (first visit only).** On an unprefixed URL with no saved choice, `proxy.ts` (Next.js 16's name for `middleware.ts`) reads `Accept-Language`; if it matches a supported locale other than English, it redirects **once** (307) to the same page in that language and shows the `LanguageSuggestion` bar ("Showing in Français · Switch back to English"). Clicking "back to English" saves `en`. The redirect also sets `NEXT_LOCALE` to the detected language, so it happens only once and the visitor is never bounced back and forth.
- **Caching:** the redirect lives only in middleware, never in the static pages themselves. Redirect responses send `Vary: Accept-Language, Cookie` and `Cache-Control: private, no-store`, so the CDN never serves one visitor's language redirect to another. Prefixed and unprefixed pages stay fully static and cacheable.
4. **Otherwise English.**
- **Bots are never redirected**: requests without `Accept-Language` or with a known crawler user-agent (Googlebot, Bingbot, AI search bots from section 13.2) get the URL they asked for, so every language version is indexed.
- **Language button** (`LanguageSwitcher`) in the header and footer on every page: one click → same page in the chosen language → choice saved. Works without JavaScript too (plain links), so it's also crawlable.

### 14.4 Translation workflow
- `messages/en.json` is the **source of truth**. Keys are namespaced (`home.hero.title`, `errors.FILE_TOO_LARGE`).
- ICU message format for plurals and variables (`{count, plural, one {# file} other {# files}}`); Arabic needs all plural forms (zero/one/two/few/many/other).
- Other languages: first draft with AI-assisted translation, then **reviewed by a native speaker** for the UI and the 28 priority SEO pages before v1.0.0. French and Arabic written natively where possible, not word for word.
- CI check: every locale has every key of `en.json` (script `pnpm i18n:check` fails the build on missing or unused keys). At runtime a missing key falls back to English, never shows a raw key.
- Never concatenate translated strings in code; never put text in images.
- Error messages from the API are translated on the frontend from the error `code`.

### 14.5 Formatting
- Sizes, numbers, percentages and dates with `Intl` (`1,5 Mo` in French, `1.5 MB` in English, Arabic numerals as the locale prefers).
- Format names (JPG, PNG, HEIC…) are never translated.

---

## 15. Analytics (privacy-friendly)
Plausible or Umami, no cookies. Custom events:
`language_changed {from, to, method: button|auto}`, `file_added {from, count}`, `convert_started {from, to, engine, count}`, `convert_done {from, to, engine, ms, savedPct}`, `convert_error {code}`, `zip_download {count}`, `cloud_notice {action: continue|skip}`, `pair_page_view {pair}`.
Never send file names or anything that could identify a person.

---

## 16. Environment variables (`.env.example`)
```
# web
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000/v1
NEXT_PUBLIC_ANALYTICS_DOMAIN=
NEXT_PUBLIC_ENV=development        # development | staging | production (controls noindex)

# api
PORT=4000
NODE_ENV=development
CORS_ORIGINS=http://localhost:3000
REDIS_URL=redis://localhost:6379
STORAGE_DRIVER=local               # local | s3
STORAGE_LOCAL_DIR=/tmp/jobs
S3_ENDPOINT=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
SIGNING_SECRET=change-me
FILE_TTL_SECONDS=3600
MAX_FILE_SIZE_MB=50
MAX_PIXELS=100000000
FREE_DAILY_QUOTA=20
JOB_TIMEOUT_MS=30000
WORKER_CONCURRENCY=2
SENTRY_DSN=
```
All env vars validated with zod at startup (app refuses to start with a clear error if one is missing).

---

## 17. Git workflow (Git Flow)

### 17.1 Branches
| Branch | Created from | Merged into | Purpose | Deploys to |
|---|---|---|---|---|
| `main` | — | — | Production code only. Every commit is a release (tagged) | `imgalchemy.com` |
| `develop` | `main` | `release/*` | Integration branch, **GitHub default branch**. All finished features land here | `staging.imgalchemy.com` |
| `feature/<issue>-<slug>` | `develop` | `develop` | One feature/task = one branch = one PR. E.g. `feature/5-local-engine` | Preview URL (Vercel) |
| `fix/<issue>-<slug>` | `develop` | `develop` | Bug found on develop/staging (not yet released) | Preview URL |
| `chore/…`, `docs/…` | `develop` | `develop` | Tooling, dependencies, docs only | Preview URL |
| `release/<x.y.z>` | `develop` | `main` **and** back into `develop` | Freeze, version bump, changelog, final fixes only — no new features | Staging |
| `hotfix/<x.y.z>` | `main` | `main` **and** back into `develop` | Urgent production fix | Production |

Rules:
- **Nobody pushes directly to `main` or `develop`** — always a PR.
- One feature branch per GitHub issue, short-lived (ideally < 3 days). Big features are split into several issues.
- Keep your feature branch up to date: `git fetch origin && git rebase origin/develop` (rebase only your own unpushed/unshared branch; otherwise merge `develop` into it).
- Delete branches after merge (GitHub setting "Automatically delete head branches").

### 17.2 Merge strategy
| PR | Strategy | Why |
|---|---|---|
| `feature/*`, `fix/*`, `chore/*`, `docs/*` → `develop` | **Squash and merge** | One clean Conventional Commit per feature on `develop` → clean changelog |
| `release/*` → `main` | **Create a merge commit** | Keeps release history; tag goes on this commit |
| `main` → `develop` (back-merge after release/hotfix) | **Create a merge commit** | Brings version bump & fixes back |
| `hotfix/*` → `main` | **Create a merge commit** | Same as release |

### 17.3 Commits — Conventional Commits
Format: `type(scope): short description` (imperative, lowercase, ≤ 72 chars).
- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Scopes: `web`, `api`, `formats`, `engine`, `seo`, `i18n`, `ui`, `docker`, `ci`, `deps`, `docs`.
- Breaking change: `feat(api)!: …` + `BREAKING CHANGE:` footer.
- Examples: `feat(engine): add AVIF encoding in web worker`, `fix(web): keep transparency when converting PNG to WebP`, `docs: add user guide in French`.
- Enforced with **commitlint** + **Husky** (`commit-msg` hook); PR titles checked in CI (since squash merges use the PR title).

### 17.4 GitHub setup
- **Default branch:** `develop`.
- **Branch protection** on `main` and `develop`: PR required, ≥ 1 approval (or self-review checklist if solo), all CI checks green, branch up to date, no force-push, no deletion. Do **not** enable "Require linear history" — it would block the release back-merge commit. Instead, allow only the merge methods from 17.2 (squash for features; merge commits for release/hotfix/back-merge PRs).
- **Issues:** one per feature/bug, using templates `.github/ISSUE_TEMPLATE/feature.yml` and `bug.yml` (goal, acceptance criteria, screenshots).
- **Labels:** `type:feature`, `type:bug`, `type:chore`, `type:docs`, `area:web`, `area:api`, `area:engine`, `area:seo`, `area:ui`, `priority:high|medium|low`, `good first issue`.
- **Milestones:** `v1.0.0 — MVP`, `v1.1.0 — Tools`, `v2.0.0 — Pro & API`.
- **GitHub Project board:** Backlog → To do → In progress → In review → Done (linked to PRs/issues automatically).
- **PR template** `.github/pull_request_template.md`:
  ```md
  ## What
  <!-- short description -->
  ## Why
  Closes #
  ## How to test
  1.
  ## Screenshots (UI changes)
  ## Checklist
  - [ ] Lint, typecheck, tests pass
  - [ ] Tested on Chrome, Firefox, Safari (+ mobile if UI)
  - [ ] Keyboard accessible, no console errors
  - [ ] Strings added in all 6 languages (`pnpm i18n:check` passes), RTL checked on `/ar`
  - [ ] Docs/README updated if needed
  ```
- `CODEOWNERS` (optional while solo), Dependabot (weekly, target branch `develop`).
- `.gitignore` (node_modules, .next, dist, coverage, .env*, except `.env.example`, `/tmp`), `.gitattributes` (`* text=auto eol=lf`, image fixtures marked `binary`). Keep test fixtures tiny (< 200 KB each) so Git LFS isn't needed.

### 17.5 Versioning & releases
- **SemVer** `MAJOR.MINOR.PATCH`. Single version in root `package.json` (apps follow it).
- `CHANGELOG.md` in **Keep a Changelog** format, generated from the Conventional Commits on `develop` with **git-cliff**, then edited by hand if needed.
- Tags: `v1.0.0` on `main`, annotated (`git tag -a v1.0.0 -m "v1.0.0"`).
- Each tag creates a **GitHub Release** (notes from the changelog).
- Pre-release testing on staging can use tags like `v1.0.0-rc.1` on the `release/1.0.0` branch.

### 17.6 Command cheat sheet
```bash
# One-time setup
git init && git checkout -b main
git commit --allow-empty -m "chore: initial commit"
git remote add origin git@github.com:<me>/imgalchemy.git && git push -u origin main
git checkout -b develop && git push -u origin develop   # then set develop as default branch on GitHub

# New feature (issue #5)
git checkout develop && git pull
git checkout -b feature/5-local-engine
# ...work, small commits...
git commit -m "feat(engine): add worker pool with comlink"
git fetch origin && git rebase origin/develop
git push -u origin feature/5-local-engine
# open PR → develop, title "feat(engine): local conversion engine", body "Closes #5", squash & merge

# Release 1.0.0
git checkout develop && git pull
git checkout -b release/1.0.0
pnpm version:set 1.0.0          # script that bumps root + apps package.json
pnpm changelog                  # git-cliff → CHANGELOG.md
git commit -am "chore(release): 1.0.0"
git push -u origin release/1.0.0
# only bug fixes on this branch (fix/… PRs into release/1.0.0, or direct commits if solo)
# open PR release/1.0.0 → main, "Create a merge commit"
git checkout main && git pull
git tag -a v1.0.0 -m "v1.0.0" && git push origin v1.0.0     # triggers production deploy + GitHub Release
git checkout develop && git pull && git merge --no-ff main && git push   # back-merge (via PR if develop is protected)

# Hotfix 1.0.1
git checkout main && git pull && git checkout -b hotfix/1.0.1
# fix + version bump + changelog → PR to main (merge commit) → tag v1.0.1 → back-merge main into develop
```

---

## 18. README & documentation

Docs are written for **two audiences**: users (people converting images) and developers (me, future contributors). Developer docs in English. User docs in English first, then in every supported language.

### 18.1 Files
| File | Audience | Content |
|---|---|---|
| `README.md` | Both | Front page of the repo (outline below) |
| `docs/USER_GUIDE.md` | Users | How to use every feature, options explained, limits, privacy, troubleshooting |
| `docs/{fr,es,de,pt,ar}/USER_GUIDE.md` | Users | Same guide in each language (also published on the site as the FAQ/help content) |
| `docs/DEVELOPMENT.md` | Devs | Prerequisites, setup, scripts, env vars, running tests, debugging workers/WASM, **"How to add a new format" checklist** |
| `docs/ARCHITECTURE.md` | Devs | Diagrams (Mermaid): local vs cloud flow, worker pool, job lifecycle, monorepo map, key decisions (ADR list) |
| `docs/API.md` | Devs | Endpoints, examples with `curl`, error codes |
| `docs/DEPLOYMENT.md` | Devs | Environments, Docker image, VPS setup, Cloudflare, secrets, rollback |
| `docs/SEO.md` | Devs/content | How pair pages are generated, how to add content, AI-search checklist |
| `docs/adr/NNNN-title.md` | Devs | Architecture Decision Records (one per big choice) |
| `CONTRIBUTING.md` | Devs | Git Flow, branch names, commit rules, PR process, code style |
| `CHANGELOG.md` | Both | Release notes |
| `SECURITY.md` | Both | How to report a vulnerability |
| `LICENSE` | Both | See Open decisions |
| `THIRD_PARTY_LICENSES.md` | Both | Codec/library licenses (libvips, libheif, libraw, ImageMagick, jSquash codecs…) |
| `apps/web/README.md`, `apps/api/README.md` | Devs | Short, app-specific scripts and notes |

### 18.2 `README.md` outline
1. Logo + name + tagline
2. Badges: CI status, latest release, license
3. **Live site link** + short demo GIF/screenshot (light and dark)
4. **For users**
   - What it does (3 bullets: any format, private, batch)
   - How to use it (3 steps with small screenshots)
   - Supported formats table (input/output, local or cloud)
   - Privacy in plain words (what stays on your device, what goes to the cloud, 1-hour deletion)
   - "Free, no account, no registration" stated clearly
   - Available languages + how to switch (automatic, or the 🌐 button)
   - FAQ (5 questions) + links to the user guide in each language
5. **For developers**
   - Tech stack (one line each)
   - Quick start:
     ```bash
     git clone … && cd imgalchemy
     nvm use && corepack enable && pnpm install
     cp .env.example .env
     docker compose -f docker/docker-compose.yml up -d   # redis (+ api with all codecs)
     pnpm dev                                            # web :3000, api :4000
     ```
   - Scripts table (`dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`, `changelog`, `version:set`)
   - Project structure (short tree)
   - Git workflow summary + link to `CONTRIBUTING.md`
   - Links to Architecture, API, Deployment docs
6. Roadmap (link to GitHub milestones)
7. License + third-party licenses + credits (Squoosh/jSquash, sharp/libvips…)

### 18.3 Licenses to check
Before adding a codec, record its license in `THIRD_PARTY_LICENSES.md`. Pay attention to: libvips, libheif and libraw (LGPL-type), ImageMagick (own license), and HEVC/HEIC patent questions — note them, don't decide alone; flag them to me.

---

## 19. Quality, tooling, CI/CD

### 19.1 Tooling & conventions
- **TypeScript strict** (+ `noUncheckedIndexedAccess`), ESLint (typescript-eslint, react, jsx-a11y), Prettier, Husky + lint-staged + commitlint.
- Node 24 LTS (`.nvmrc`), pnpm via Corepack (`packageManager` field). TypeScript 6 and ESLint 9 until typescript-eslint and the React/a11y plugins support TS 7 / ESLint 10.
- Naming: components `PascalCase.tsx`, utilities `camelCase.ts`, one component per file, named exports.
- No `any`; validate all external input with **zod** (API bodies, options JSON, env vars).

### 19.2 Tests
- **Vitest** unit: registry, `route()`, magic-byte detection, option validation, rename pattern, quota logic.
- **API integration**: Fastify `inject()` with one fixture per format.
- **Playwright e2e**: PNG → WebP → download; HEIC → JPG (local); RAW → JPG (cloud, against docker-compose API); ZIP of 10 files; mobile viewport; keyboard-only flow; **i18n**: auto-redirect with `Accept-Language: fr` on first visit, no redirect for Googlebot UA or on a prefixed URL, language button keeps the same page and saves the choice, Arabic page has `dir="rtl"` and no layout overflow; a smoke test of the home page in all 6 locales.
- Coverage target: ≥ 80 % for `packages/formats` and `apps/api`.

### 19.3 Performance budgets
- Landing page initial JS ≤ 220 KB gzipped (React DOM + the Next.js runtime are ~155 KB of it), checked in CI by `pnpm js-budget`; codecs only on demand. *(v1.4: was 120 KB, not reachable with React/Next.js.)*
- Lighthouse ≥ 95 (performance, accessibility, best practices), SEO = 100 on pair pages.

### 19.4 CI/CD (GitHub Actions)
| Trigger | Jobs |
|---|---|
| PR → `develop` / `release/*` / `main` | install (cache) → lint → typecheck → unit → build → e2e → PR-title lint; Vercel preview for web |
| Push to `develop` | All checks → deploy **staging** (web + API Docker image tagged `develop`) |
| Push to `release/*` | All checks → deploy to staging for final QA |
| Tag `v*.*.*` on `main` | Build API image `vX.Y.Z` + `latest` → deploy **production** → GitHub Release with changelog notes → IndexNow ping |
| Weekly | Dependabot PRs to `develop` |

Observability: Sentry (web + API, `release` = git tag), pino JSON logs on API, uptime monitor on `/health`.

---

## 20. Roadmap — steps, branches, acceptance criteria

Each step = one GitHub issue = one branch = one PR into `develop` (big steps may be split into several issues). All are in milestone **v1.0.0 — MVP**.

### Phase 1 — MVP
| # | Branch | Step | Done when… |
|---|---|---|---|
| 0 | `main`, `develop` | Repo setup: GitHub repo, branches, protection rules, labels, milestones, templates, `.gitignore`, `.gitattributes`, LICENSE, empty README | `develop` is default branch; direct push to `main`/`develop` is blocked |
| 1 | `feature/1-monorepo-scaffold` | pnpm workspaces, TS configs, ESLint/Prettier, Husky/commitlint, empty Next.js + Fastify apps, `packages/formats`, CI workflow | `pnpm dev` runs web :3000 + api :4000; CI green on the PR |
| 2 | `feature/2-format-registry` | Registry, `route()`, `detect()` | Unit tests cover all formats and 20+ routes |
| 3 | `feature/3-layout-i18n-theme` | Design tokens, Header/Footer, theme toggle, i18n setup (6 locales config, middleware auto-detection, `LanguageSwitcher`, `LanguageSuggestion`, RTL, `i18n:check` script) | All 6 languages render; auto-detection and the language button work as in 14.3; `/ar` is correct RTL; dark mode works; Lighthouse a11y ≥ 95 |
| 4 | `feature/4-dropzone-queue` | DropZone, FileQueue, FileCard, Zustand store | Add/remove by drop, click, paste, folder; thumbnails; real format shown |
| 5 | `feature/5-local-engine` | Worker pool, native fast path, jSquash JPG/PNG/WebP/AVIF | 50 PNGs → WebP/JPG/AVIF without freezing the UI |
| 6 | `feature/6-settings-auto-convert` | SettingsPanel from registry, auto-convert, progress, cancel | Options apply and re-run; cancel works; summary line correct |
| 7 | `feature/7-download-zip` | Per-file download, ZIP, rename pattern, duplicate names | ZIP of 100 files OK on Chrome, Firefox, Safari |
| 8 | `feature/8-heic-gif-jxl-local` | libheif-js, gifsicle, JXL in browser | HEIC → JPG works locally on desktop and iPhone Safari |
| 9 | `feature/9-api-conversion` | `/convert`, `/jobs`, `/files`, BullMQ, sharp, storage, cleanup, limits, errors | Integration tests pass; files deleted after TTL; limits enforced |
| 10 | `feature/10-docker-codecs` | Dockerfile (libvips + libheif + libjxl, hardened ImageMagick, libraw, poppler), docker-compose | `docker compose up` converts RAW→JPG, PSD→PNG, JPG→HEIC, PDF→JPG |
| 11 | `feature/11-cloud-path-web` | CloudNotice, upload progress, SSE, download, delete-now | Mixed batch (local + cloud) ends in one ZIP |
| 12 | `feature/12-seo-pages` | Pair/format/hub pages, JSON-LD, sitemap, robots (AI crawlers), llms.txt, OG images, 28 priority pages in all 6 languages, hreflang | JSON-LD passes the Schema.org validator; Lighthouse SEO 100; pages readable with JS disabled; staging is noindex |
| 13 | `feature/13-legal-analytics-security` | Legal pages, analytics, Sentry, security headers | securityheaders.com grade A; privacy page complete |
| 14 | `feature/14-deploy-pipeline` | Staging + production deploy, domain, SSL, Cloudflare, uptime monitor | `staging.` deploys from `develop`; production deploy works from a tag |
| 15 | `docs/15-readme-user-dev-docs` | README, USER_GUIDE (6 languages), DEVELOPMENT, ARCHITECTURE, API, DEPLOYMENT, CONTRIBUTING, SECURITY, THIRD_PARTY_LICENSES | A new developer can run the project from the README alone in < 15 min |
| 16 | `release/1.0.0` | Freeze, full QA on staging, usability test (section 3), version bump, CHANGELOG, merge to `main`, tag `v1.0.0`, GitHub Release, back-merge to `develop`, submit sitemaps + IndexNow | `imgalchemy.com` live on v1.0.0; Release published; `develop` contains the release commit |

**Launch checklist (part of step 16):** Search Console + Bing Webmaster Tools verified, sitemaps submitted, `/health` monitored, Sentry receiving events from `v1.0.0`, backups/rollback tested, Product Hunt / Show HN / AlternativeTo posts prepared.

### Phase 2 — Tools (milestone v1.1.0, same Git Flow)
Resize (presets: Instagram 1080×1080, Story 1080×1920, Full HD, 4K, product 1000×1000), crop, rotate/flip, **compress to target size** (binary search on quality), CompareSlider, favicon generator (ICO + PNGs + `site.webmanifest` + HTML snippet), image → PDF / PDF → images, animated GIF ↔ WebP/AVIF, remove EXIF/GPS tool, PWA install + offline, Android share target.

### Phase 3 — Optional monetization (milestone v2.0.0, only if I decide so later)
The free, no-account experience of v1 stays exactly as it is forever; anything paid is an **optional extra** for heavy users. Ideas: optional accounts (email magic link), Pro plan (Stripe) for bigger cloud limits, API keys + usage metering + `/developers` docs, possibly discreet ads outside the tool (decide later), WordPress/WooCommerce plugin that converts uploads to WebP/AVIF through our API.

---

## 21. Content & copy guidelines
- Tone: friendly, short, confident. No jargon on user pages; technical depth only in format guides and docs.
- Privacy promise near the drop zone: *"Your files never leave your device"* (local) / *"Uploaded securely, deleted within 1 hour"* (cloud). **Never claim "no upload" on a page whose pair routes to the cloud.**
- Every SEO text unique — no spinning, no keyword stuffing; real facts (format history, compatibility, measured size savings).
- English is the reference copy; other languages adapt it naturally (local idioms, not word-for-word). Examples: FR "Convertir HEIC en JPG" · ES "Convertir HEIC a JPG" · DE "HEIC in JPG umwandeln" · PT "Converter HEIC para JPG" · AR "تحويل HEIC إلى JPG". Have native speakers check the main strings.
- Say "free" and "no sign-up" clearly near the drop zone in every language.

---

## 22. Definition of Done (every PR)
- [ ] Branch name and PR title follow section 17; PR linked to its issue (`Closes #…`)
- [ ] Lint, typecheck, unit and e2e tests pass in CI
- [ ] Works in Chrome, Firefox, Safari desktop + iOS Safari + Android Chrome (UI changes)
- [ ] Keyboard accessible, no console errors, respects section 3 (UX principles)
- [ ] Strings in all 6 languages, `pnpm i18n:check` passes, RTL checked on `/ar`
- [ ] Nothing asks the user to sign up, log in or pay
- [ ] README/docs updated if setup, scripts, env vars or behaviour changed
- [ ] No secrets, no large binaries committed
- [ ] Squash-merged into `develop`, branch deleted

---

## 23. Open decisions (ask me when we reach them)
0. ✅ *Decided 2026-11-29: en, fr, es, de, pt, ar.* **Language list for v1**: default is en, fr, es, de, pt, ar. Confirm or change (e.g. add Italian, Turkish, Hindi, Indonesian) at step 3 — it's one config entry per language plus translations.
1. ✅ *Decided 2026-11-29: MIT.* **License**: open source (MIT / AGPL-3.0) or private repo with "All rights reserved"? Affects step 0 and the third-party license review.
2. **AI training crawlers** (GPTBot, ClaudeBot, Google-Extended): allow (default — more brand presence) or block (search bots stay allowed either way)?
3. **Hosting**: Vercel vs Cloudflare Pages for web; Hetzner vs Fly.io for the API.
4. **Analytics**: Plausible (paid, hosted) vs Umami (self-hosted).
5. **HEIC/HEVC**: confirm the legal position before shipping HEIC *output* (input decode is the main need).

---

## 24. Start here
Begin with **Step 0 (repo setup)**, then **Step 1 (monorepo scaffold)** on `feature/1-monorepo-scaffold`. Before writing code, confirm the tool versions you'll use (Node, pnpm, Next.js, Fastify, Tailwind) and ask me any blocking question (including Open decision #1) in one short list.
