# Deploying the web app on Cloudflare Pages

v1 is a static site: every conversion runs in the browser, and the cloud path is off
(`NEXT_PUBLIC_CLOUD_ENABLED=false`). It runs on the free plan of Cloudflare Pages; the only cost
is the domain, `imgalchemy.com`.

## What the build produces

`pnpm --filter @imgalchemy/web build` runs `next build` (static export, `output: 'export'`), then
`scripts/pages-build.ts`, which turns `apps/web/out/` into a Pages site:

| File                       | Role                                                                                                                                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `*.html`, `_next/`, `og/`  | The pages (English at the root, other languages under `/fr`, `/es`…), assets and Open Graph images.                                                                                                       |
| `<locale>/404.html`        | "Page not found" in each language. Pages serves the nearest one.                                                                                                                                          |
| `_headers`                 | Security headers from `lib/security.ts` (CSP, HSTS, `nosniff`, referrer and permissions policies, no framing). Outside production it adds `X-Robots-Tag: noindex, nofollow`. Also sets the OG image type. |
| `_redirects`               | `/en` and `/en/*` → the unprefixed English URLs (301).                                                                                                                                                    |
| `_routes.json`             | Runs the language Function on unprefixed pages only.                                                                                                                                                      |
| `functions/_middleware.ts` | The Pages Function: redirects a first visit to the browser language (or the saved choice) on unprefixed URLs. Crawlers are never redirected (spec §14.3).                                                 |

To check it locally like Pages does: `pnpm --filter @imgalchemy/web start` (serves `out/` with
the same rules and runs the Function). The e2e tests and Lighthouse use the same server.

## 1. Connect the repository

In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**, choose
`ibrahim-ih/imgalchemy`.

| Setting                | Value                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| Production branch      | `main`                                                                                                 |
| Framework preset       | None                                                                                                   |
| Root directory         | `apps/web`                                                                                             |
| Build command          | `cd ../.. && corepack enable && pnpm install --frozen-lockfile && pnpm --filter @imgalchemy/web build` |
| Build output directory | `out`                                                                                                  |

The root directory makes Pages find `functions/` (the language redirect) next to `out/`.

### Environment variables

Set them under **Settings → Environment variables**, separately for Production and Preview.

| Variable                    | Production                | Preview (staging)        |
| --------------------------- | ------------------------- | ------------------------ |
| `NODE_VERSION`              | `24`                      | `24`                     |
| `NEXT_PUBLIC_ENV`           | `production`              | `staging`                |
| `NEXT_PUBLIC_SITE_URL`      | `https://imgalchemy.com`  | `https://imgalchemy.com` |
| `NEXT_PUBLIC_CLOUD_ENABLED` | `false`                   | `false`                  |
| `NEXT_PUBLIC_RELEASE`       | the release tag, optional | optional                 |

Analytics: see [section 6](#6-audience-measurement-umami-cloud). Sentry (`NEXT_PUBLIC_SENTRY_DSN`) stays empty until
it is set up; see `.env.example`.

## 2. Previews are staging

Every branch and pull request gets a preview URL (`<hash>.imgalchemy.pages.dev`). Built with
`NEXT_PUBLIC_ENV=staging`, previews are never indexed:

- `X-Robots-Tag: noindex, nofollow` on every response;
- `<meta name="robots" content="noindex">` on every page;
- `robots.txt` disallows everything.

`develop` can be given a fixed preview alias in **Settings → Builds → Branch deployments**, to
serve as `staging`.

## 3. Domain

1. **Custom domains → Set up a domain**: `imgalchemy.com`. The domain is already on Cloudflare,
   so the DNS record is created automatically.
2. Add `www.imgalchemy.com` the same way, then redirect it to the apex: **Rules → Redirect
   Rules** (zone `imgalchemy.com`), "Redirect from WWW to root" template, 301, keep the query
   string.
3. **SSL/TLS**: mode Full (strict), "Always Use HTTPS" on. HSTS is already sent by `_headers`;
   don't turn on HSTS _preload_ without deciding it first (it can't easily be undone).

## 4. E-mail

`contact@imgalchemy.com` (legal pages, privacy requests, `SECURITY.md`): **Email → Email
Routing**, free, forwards it to a personal address.

## 5. After the first production deploy

- Check the headers on https://securityheaders.com (expected: A).
- Submit `https://imgalchemy.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
- Ping IndexNow on each release (spec §12.2, launch checklist).

## 6. Audience measurement (Umami Cloud)

Visitors, page views, conversions and language changes, as aggregated numbers: no cookie, no
identifier, no file name (spec §15). Events go straight from the browser to Umami's API
(`https://cloud.umami.is/api/send`): no Umami script is loaded, and the CSP allows that origin
only when the three variables below are set.

1. In Umami Cloud: **Settings → Websites → (the site) → Edit**. The **Website ID** is the UUID shown
   there (the same as `data-website-id` in the tracking code).
2. In Cloudflare Pages: **Settings → Environment variables → Production** (not Preview, so
   staging visits don't count):

   | Variable                         | Value                    |
   | -------------------------------- | ------------------------ |
   | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `umami`                  |
   | `NEXT_PUBLIC_ANALYTICS_HOST`     | `https://cloud.umami.is` |
   | `NEXT_PUBLIC_ANALYTICS_SITE`     | the Website ID           |

3. Redeploy production (**Deployments → latest production deployment → Retry deployment**): the
   variables are read at build time.

With these set, the privacy policy lists Umami among the service providers automatically.

What arrives in Umami:

| Event              | Properties                                              | When                                                    |
| ------------------ | ------------------------------------------------------- | ------------------------------------------------------- |
| page view          | path, referrer (without query string), browser language | every page                                              |
| `file_added`       | `from` (format), `count`                                | files dropped or picked                                 |
| `convert_started`  | `from`, `to`, `engine` (`device` / `cloud`), `count`    | a batch starts                                          |
| `convert_done`     | `from`, `to`, `engine`, `ms`, `savedPct`                | each converted image                                    |
| `convert_error`    | `code`                                                  | a conversion fails or is not available yet              |
| `zip_download`     | `count`                                                 | "Download all"                                          |
| `language_changed` | `from`, `to`, `method` (`button` / `auto`)              | language menu, or the automatic redirect on first visit |
| `pair_page_view`   | `pair` (e.g. `heic-to-jpg`)                             | a conversion page is opened                             |
| `cloud_notice`     | `action` (`continue` / `skip`)                          | v2 only (cloud path)                                    |

In Umami: **Events** shows the counts per event; click an event to break it down by property
(e.g. `language_changed` by `to`, `convert_done` by `to`).

## Limits of the free plan (as of December 2026)

- 500 builds a month; 20,000 files and 25 MiB per file per deployment (the site has about
  2,000 files, the largest 3.3 MB).
- Static requests are unlimited. The language Function counts toward the Workers free quota
  (100,000 requests a day): `_routes.json` keeps it off assets and prefixed pages, and the
  English pages redirect only on a first visit.

## Cloud path (v2)

The conversion API (`apps/api`, Docker image) isn't deployed in v1. To turn the cloud path on
later: deploy the API, set `NEXT_PUBLIC_CLOUD_ENABLED=true` and `NEXT_PUBLIC_API_URL`, and add
the API host to `apps/web/lib/legal.ts`.
