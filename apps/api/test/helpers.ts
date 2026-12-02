import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { FastifyInstance } from 'fastify';
import sharp from 'sharp';

import { buildApp } from '../src/app.ts';
import { loadEnv } from '../src/env.ts';
import type { RunTool } from '../src/lib/tools.ts';

/** No native tools (like a dev machine): ImageMagick/LibRaw formats are refused. */
export const noTools: RunTool = () =>
  Promise.reject(Object.assign(new Error('missing'), { code: 'ENOENT' }));

/** A test app with its own storage folder and a clock the test can move. */
export async function testApp(
  vars: Record<string, string> = {},
  redisPrefix?: string,
  tools: { run?: RunTool; which?: (name: string) => Promise<boolean> } = {},
) {
  const dir = await mkdtemp(path.join(tmpdir(), 'imgalchemy-test-'));
  const clock = { now: Date.UTC(2026, 10, 30, 12) };
  const app = await buildApp({
    env: loadEnv({ NODE_ENV: 'test', STORAGE_LOCAL_DIR: dir, ...vars }),
    logger: false,
    now: () => clock.now,
    ...(redisPrefix ? { redisPrefix } : {}),
    run: tools.run ?? noTools,
    which: tools.which ?? (async () => false),
  });
  return { app, dir, clock };
}

/** A multipart/form-data body, as a browser would send it. */
export function form(
  fields: Record<string, string>,
  files: Array<{ field?: string; name: string; type: string; data: Buffer }> = [],
) {
  const boundary = `----imgalchemy${Math.random().toString(16).slice(2)}`;
  const chunks: Buffer[] = [];
  for (const [name, value] of Object.entries(fields)) {
    chunks.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`,
      ),
    );
  }
  for (const file of files) {
    chunks.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${file.field ?? 'file'}"; filename="${file.name}"\r\nContent-Type: ${file.type}\r\n\r\n`,
      ),
      file.data,
      Buffer.from('\r\n'),
    );
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return {
    payload: Buffer.concat(chunks),
    headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
  };
}

/** A real PNG made by sharp: a gradient-ish noise so encoders have work to do. */
export async function png(width = 64, height = 48): Promise<Buffer> {
  const raw = Buffer.alloc(width * height * 3);
  for (let i = 0; i < raw.length; i++) raw[i] = (i * 7 + (i >> 5)) % 256;
  return sharp(raw, { raw: { width, height, channels: 3 } })
    .png()
    .toBuffer();
}

export const pngFile = async (width?: number, height?: number) => ({
  name: 'photo.png',
  type: 'image/png',
  data: await png(width, height),
});

export async function convert(
  app: FastifyInstance,
  to: string,
  file: { name: string; type: string; data: Buffer },
  options?: Record<string, unknown>,
) {
  const body = form({ to, ...(options ? { options: JSON.stringify(options) } : {}) }, [file]);
  return app.inject({ method: 'POST', url: '/v1/convert', ...body });
}

/** A job as GET /jobs/:id returns it. */
export interface JobView {
  id: string;
  status: string;
  progress: number;
  expiresAt: string;
  result?: { url: string; size: number; width: number; height: number; format: string };
  error?: { code: string; message: string };
}

/** Polls GET /jobs/:id until the job is finished. */
export async function waitForJob(app: FastifyInstance, id: string): Promise<JobView> {
  for (let i = 0; i < 200; i++) {
    const res = await app.inject({ method: 'GET', url: `/v1/jobs/${id}` });
    const job = res.json<JobView>();
    if (!['queued', 'processing'].includes(job.status)) return job;
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error(`job ${id} did not finish`);
}

/** The result of a finished job (fails the test when there is none). */
export function resultOf(job: JobView): NonNullable<JobView['result']> {
  if (!job.result) throw new Error(`job ${job.id} has no result (${job.status})`);
  return job.result;
}
