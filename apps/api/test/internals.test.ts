import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { Redis } from 'ioredis';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { convertImage, toApiError } from '../src/lib/convert.ts';
import { ApiError } from '../src/lib/errors.ts';
import { RedisQuota } from '../src/lib/quota.ts';
import { parseFailure, toJobState } from '../src/queue/bullmq.ts';
import { MemoryQueue } from '../src/queue/memory.ts';
import type { JobData, JobResult } from '../src/queue/types.ts';
import { form, noTools, png, testApp } from './helpers.ts';

const NOW = Date.UTC(2026, 10, 30, 12);
const job = (id: string): JobData => ({
  id,
  from: 'png',
  to: 'webp',
  options: {},
  createdAt: NOW,
  expiresAt: NOW + 1000,
});
const result: JobResult = { format: 'webp', file: 'output.webp', size: 1, width: 1, height: 1 };

describe('MemoryQueue', () => {
  it('runs jobs in order with the given concurrency and reports progress', async () => {
    const started: string[] = [];
    const releases: Array<() => void> = [];
    const queue = new MemoryQueue(async (data, progress) => {
      started.push(data.id);
      await progress(50);
      await new Promise<void>((r) => releases.push(r));
      return result;
    }, 1);
    await queue.add(job('a'));
    await queue.add(job('b'));
    await new Promise((r) => setTimeout(r, 0));
    expect(started).toEqual(['a']);
    expect(await queue.counts()).toEqual({ waiting: 1, active: 1 });
    expect(await queue.get('a')).toMatchObject({ status: 'processing', progress: 50 });
    expect(await queue.get('b')).toMatchObject({ status: 'queued', progress: 0 });

    await queue.remove('b');
    releases.shift()?.();
    await new Promise((r) => setTimeout(r, 0));
    expect(await queue.get('a')).toMatchObject({ status: 'done', progress: 100, result });
    expect(await queue.get('b')).toBeNull();
    expect(started).toEqual(['a']);
    await queue.close();
  });

  it('keeps the code of API errors and hides anything else', async () => {
    const queue = new MemoryQueue(async (data) => {
      if (data.id === 'api') throw new ApiError('CORRUPT_FILE', 'damaged');
      throw new Error('stack trace with /secret/paths');
    }, 2);
    await queue.add(job('api'));
    await queue.add(job('other'));
    await new Promise((r) => setTimeout(r, 0));
    expect((await queue.get('api'))?.error).toEqual({ code: 'CORRUPT_FILE', message: 'damaged' });
    expect((await queue.get('other'))?.error).toEqual({
      code: 'INTERNAL',
      message: 'The conversion failed.',
    });
  });

  it('runs nothing after close', async () => {
    let runs = 0;
    const queue = new MemoryQueue(async () => {
      runs++;
      return result;
    }, 1);
    await queue.close();
    await queue.add(job('x'));
    await new Promise((r) => setTimeout(r, 0));
    expect(runs).toBe(0);
  });
});

describe('BullMQ failure reasons', () => {
  it('reads our JSON errors and hides the rest', () => {
    expect(parseFailure(JSON.stringify({ code: 'TIMEOUT', message: 'slow' }))).toEqual({
      code: 'TIMEOUT',
      message: 'slow',
    });
    for (const reason of [
      undefined,
      'job stalled more than allowable limit',
      '{"code":"NOPE"}',
      '1',
    ]) {
      expect(parseFailure(reason)).toEqual({ code: 'INTERNAL', message: 'The conversion failed.' });
    }
  });
});

describe('BullMQ job states', () => {
  const data = job('j');
  it('reports done only with a result, and maps the other states', () => {
    expect(
      toJobState('completed', { data, progress: 100, returnvalue: result, failedReason: '' }),
    ).toEqual({ data, status: 'done', progress: 100, result });
    // Completed but read before its return value landed: not done yet.
    expect(
      toJobState('completed', {
        data,
        progress: 100,
        returnvalue: null as unknown as JobResult,
        failedReason: '',
      }),
    ).toEqual({ data, status: 'processing', progress: 99 });
    expect(
      toJobState('active', { data, progress: 40, returnvalue: result, failedReason: '' }),
    ).toMatchObject({ status: 'processing', progress: 40 });
    expect(
      toJobState('failed', {
        data,
        progress: {},
        returnvalue: result,
        failedReason: JSON.stringify({ code: 'CORRUPT_FILE', message: 'x' }),
      }),
    ).toMatchObject({ status: 'error', progress: 0, error: { code: 'CORRUPT_FILE' } });
    expect(
      toJobState('waiting', { data, progress: 0, returnvalue: result, failedReason: '' }),
    ).toMatchObject({
      status: 'queued',
    });
  });
});

describe('RedisQuota', () => {
  /** Just the Redis commands the quota uses, in memory. */
  const fakeRedis = () => {
    const store = new Map<string, number>();
    const ttl = new Map<string, number>();
    const redis = {
      incr: async (k: string) => {
        store.set(k, (store.get(k) ?? 0) + 1);
        return store.get(k) ?? 0;
      },
      decr: async (k: string) => {
        store.set(k, (store.get(k) ?? 0) - 1);
        return store.get(k) ?? 0;
      },
      expire: async (k: string, s: number) => {
        ttl.set(k, s);
        return 1;
      },
    };
    return { redis: redis as unknown as Redis, store, ttl };
  };

  it('counts per day in Redis, with an expiry, and gives back refused attempts', async () => {
    const { redis, store, ttl } = fakeRedis();
    const quota = new RedisQuota(redis, 'q');
    expect(await quota.take('ip', 2, NOW)).toBe(true);
    expect(await quota.take('ip', 2, NOW)).toBe(true);
    expect(await quota.take('ip', 2, NOW)).toBe(false);
    expect(store.get('q:2026-11-30:ip')).toBe(2);
    expect(ttl.get('q:2026-11-30:ip')).toBe(172800);
    expect(await quota.take('ip', 2, NOW + 24 * 3600_000)).toBe(true);
  });
});

describe('convertImage', () => {
  it('maps sharp errors to API codes', () => {
    expect(toApiError(new Error('Input image exceeds pixel limit')).code).toBe('TOO_MANY_PIXELS');
    expect(toApiError(new Error('timeout: 1s')).code).toBe('TIMEOUT');
    expect(toApiError(new Error('VipsJpeg: Premature end of input file')).code).toBe(
      'CORRUPT_FILE',
    );
    expect(toApiError(new Error('EACCES: permission denied')).code).toBe('INTERNAL');
    expect(toApiError('weird').code).toBe('INTERNAL');
    const own = new ApiError('TIMEOUT', 'x');
    expect(toApiError(own)).toBe(own);
  });

  it('stops conversions that take too long', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'imgalchemy-convert-'));
    const input = path.join(dir, 'in.png');
    await writeFile(input, await png(4000, 3000));
    await expect(
      convertImage(
        input,
        path.join(dir, 'out.avif'),
        'avif',
        { effort: 9 },
        { maxPixels: 1e8, timeoutMs: 1 },
        {
          from: 'png',
          run: noTools,
          temp: (n) => path.join(dir, n),
          quantizeWithMagick: new Set(),
        },
      ),
    ).rejects.toMatchObject({ code: 'TIMEOUT' });
  });

  it('refuses formats it cannot write', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'imgalchemy-convert-'));
    const input = path.join(dir, 'in.png');
    await writeFile(
      input,
      await sharp({ create: { width: 2, height: 2, channels: 3, background: '#000' } })
        .png()
        .toBuffer(),
    );
    await expect(
      convertImage(
        input,
        path.join(dir, 'out.psd'),
        'psd',
        {},
        { maxPixels: 1e8, timeoutMs: 5000 },
        {
          from: 'png',
          run: noTools,
          temp: (n) => path.join(dir, n),
          quantizeWithMagick: new Set(),
        },
      ),
    ).rejects.toMatchObject({ code: 'UNSUPPORTED_OUTPUT' });
  });
});

describe('request format', () => {
  it('answers VALIDATION_ERROR to a request that is not multipart', async () => {
    const { app } = await testApp();
    try {
      const res = await app.inject({
        method: 'POST',
        url: '/v1/convert',
        payload: { to: 'webp' },
      });
      expect(res.statusCode).toBe(406);
      expect(res.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
      const extraFields = form({ to: 'webp', a: '1', b: '2', c: '3', d: '4', e: '5' });
      const tooMany = await app.inject({ method: 'POST', url: '/v1/convert', ...extraFields });
      expect(tooMany.statusCode).toBe(400);
      expect(tooMany.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
    } finally {
      await app.close();
    }
  });
});
