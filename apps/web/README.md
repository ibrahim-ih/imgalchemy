# @imgalchemy/web

Next.js app (App Router), every page under `app/[locale]`. From the repo root: `pnpm dev`, or `pnpm --filter @imgalchemy/web dev` to run it alone on :3000.

## Languages (PROJECT_PROMPT.md section 14)

- `i18n/config.ts`: the 6 locales (code, native name, direction, `Intl` locale). Adding one = an entry here + `messages/<code>.json`.
- `proxy.ts` (Next.js 16's new name for `middleware.ts`) chooses the language on unprefixed URLs: crawlers are never redirected, then the `NEXT_LOCALE` cookie, then `Accept-Language` on a first visit (one 307 redirect, `Vary: Accept-Language, Cookie`, `Cache-Control: private, no-store`). Prefixed URLs are never redirected. The rules are in `i18n/detect.ts` with unit tests.
- After an automatic redirect, the URL carries `#lang-auto` so `LanguageSuggestion` shows once. A fragment keeps static pages cacheable and needs no extra cookie.
- `LanguageSwitcher` renders plain links (crawlable, works without JavaScript); with JavaScript it also saves the choice in `NEXT_LOCALE`.
- Missing translations fall back to English at runtime (`i18n/messages.ts`); `pnpm i18n:check` catches them in CI.

## Theme

`lib/theme.ts` holds an inline script that applies the saved theme (or the system one) before the first paint, so there is no flash. Tailwind's `dark:` variant follows the `dark` class on `<html>`.

## RTL

Use logical utilities (`ms-*`, `pe-*`, `start-*`, `text-start`…). ESLint rejects `ml-*`, `pr-*`, `left-*` and friends. Wrap file names, sizes and numbers in `<bdi>`.

## Tests

- Unit (Vitest): `i18n/*.test.ts`, `lib/*.test.ts`, run by `pnpm test` at the root.
- E2E (Playwright, `e2e/`): `pnpm build && pnpm test:e2e`. Covers language detection, crawlers, the language button, RTL overflow, the theme and axe accessibility checks (WCAG 2.2 AA) in light and dark mode, on desktop and mobile.
