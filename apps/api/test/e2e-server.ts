/**
 * The API as the web e2e tests use it (apps/web/playwright.config.ts): the real app (routes,
 * in-process queue, SSE, signed downloads, limits, sharp) with stand-in native tools, so PSD/RAW
 * files take the full cloud path on a machine without ImageMagick or LibRaw.
 */
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { buildApp } from '../src/app.ts';
import { loadEnv } from '../src/env.ts';
import { createFakeTools } from './fake-tools.ts';

const env = loadEnv({
  NODE_ENV: 'test',
  PORT: process.env.PORT ?? '4000',
  CORS_ORIGINS: process.env.CORS_ORIGINS ?? 'http://localhost:3000',
  LOG_LEVEL: 'warn',
  STORAGE_LOCAL_DIR: await mkdtemp(path.join(tmpdir(), 'imgalchemy-e2e-')),
  RATE_LIMIT_PER_MINUTE: '10000',
  FREE_DAILY_QUOTA: '10000',
});
const app = await buildApp({ env, run: createFakeTools().run, which: async () => true });
await app.listen({ host: '127.0.0.1', port: env.PORT });
