# @imgalchemy/api

Fastify API, served under `/v1`. From the repo root: `pnpm --filter @imgalchemy/api dev` (:4000).

- `src/env.ts` validates environment variables with zod; the app refuses to start on invalid values.
- `src/app.ts` builds the app without listening, so tests use `app.inject()`.
- `pnpm build` bundles to `dist/server.js` with esbuild (workspace packages are bundled in, npm dependencies stay external); `pnpm start` runs it.

| Endpoint         | Response          |
| ---------------- | ----------------- |
| `GET /v1/health` | `{ ok, version }` |
