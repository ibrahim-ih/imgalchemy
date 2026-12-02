import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import { apiError } from '@imgalchemy/types';
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';

import type { ApiContext } from './context.ts';
import type { Env } from './env.ts';
import { detectCapabilities } from './lib/capabilities.ts';
import { ApiError } from './lib/errors.ts';
import { CLEANUP_EVERY_MS, cleanup, makeProcessor } from './lib/jobs.ts';
import type { ReportError } from './lib/monitoring.ts';
import { MemoryQuota, RedisQuota } from './lib/quota.ts';
import { LocalStorage } from './lib/storage.ts';
import { type RunTool, runTool } from './lib/tools.ts';
import { BullQueue } from './queue/bullmq.ts';
import { MemoryQueue } from './queue/memory.ts';
import { convertRoutes } from './routes/convert.ts';
import { fileRoutes } from './routes/files.ts';
import { formatRoutes } from './routes/formats.ts';
import { healthRoutes } from './routes/health.ts';
import { jobRoutes } from './routes/jobs.ts';

export interface BuildAppOptions {
  env: Env;
  logger?: FastifyServerOptions['logger'];
  /** Clock, injectable for tests (TTL, quotas). */
  now?: () => number;
  /** Redis key prefix for BullMQ and quotas (tests isolate their runs with it). */
  redisPrefix?: string;
  /** Native tools runner and PATH lookup, replaced in tests. */
  run?: RunTool;
  which?: (name: string) => Promise<boolean>;
  /** Unexpected errors (HTTP 500), for the error monitoring service. */
  report?: ReportError;
}

declare module 'fastify' {
  interface FastifyInstance {
    /** Deletes expired files now (also runs every 5 minutes). */
    cleanup: () => Promise<number>;
    ctx: ApiContext;
  }
}

/** Download tokens are credentials for an hour: never written to the logs. */
const redactUrl = (url: string) => url.replace(/\/files\/[^/?]+/, '/files/[token]');

/** Creates the Fastify app without listening, so tests can use `app.inject()`. */
export async function buildApp({
  env,
  logger,
  now = Date.now,
  redisPrefix,
  run = runTool,
  which,
  report = () => {},
}: BuildAppOptions): Promise<FastifyInstance> {
  // Spec §11: no IPs, file names or download tokens in the logs.
  const serializers = {
    req: (req: { method: string; url: string }) => ({
      method: req.method,
      url: redactUrl(req.url),
    }),
  };
  const app = Fastify({
    logger:
      logger === false
        ? false
        : {
            ...(typeof logger === 'object' ? logger : { level: env.LOG_LEVEL }),
            serializers,
          },
    // Signed download tokens are ~150 characters (default limit: 100).
    maxParamLength: 512,
  });

  const storage = new LocalStorage(env.STORAGE_LOCAL_DIR);
  await storage.init();
  const capabilities = await detectCapabilities(run, which);
  const processor = makeProcessor(env, storage, run, capabilities);
  const bull = env.REDIS_URL
    ? new BullQueue(processor, {
        url: env.REDIS_URL,
        concurrency: env.WORKER_CONCURRENCY,
        ttlSeconds: env.FILE_TTL_SECONDS,
        ...(redisPrefix ? { prefix: redisPrefix } : {}),
      })
    : null;
  const ctx: ApiContext = {
    env,
    storage,
    queue: bull ?? new MemoryQueue(processor, env.WORKER_CONCURRENCY),
    capabilities,
    quota: bull
      ? new RedisQuota(bull.redis, `${redisPrefix ?? 'imgalchemy'}:quota`)
      : new MemoryQuota(),
    run,
    now,
  };
  app.decorate('ctx', ctx);
  app.decorate('cleanup', () => cleanup(ctx));
  app.log.info(
    {
      queue: ctx.queue.driver,
      read: [...ctx.capabilities.decode],
      write: [...ctx.capabilities.encode],
    },
    'conversion engine ready',
  );

  // Spec §11: the API only answers JSON and downloads, never pages. Nothing it sends may be
  // rendered, framed or sniffed as another type.
  app.addHook('onSend', async (_request, reply) => {
    void reply.headers({
      'content-security-policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      'cross-origin-opener-policy': 'same-origin',
      ...(env.NODE_ENV === 'production'
        ? { 'strict-transport-security': 'max-age=63072000; includeSubDomains' }
        : {}),
    });
  });

  await app.register(cors, {
    origin: env.CORS_ORIGINS,
    methods: ['GET', 'POST', 'DELETE'],
  });

  // Spec §10: 60 requests/min per IP for anonymous use (health checks excepted).
  await app.register(rateLimit, {
    max: env.RATE_LIMIT_PER_MINUTE,
    timeWindow: 60_000,
    ...(bull ? { redis: bull.redis, nameSpace: `${redisPrefix ?? 'imgalchemy'}:rate:` } : {}),
    errorResponseBuilder: (_request, context) =>
      new ApiError('RATE_LIMITED', 'Too many requests. Try again in a minute.', {
        limit: context.max,
        retryAfterSeconds: Math.ceil(context.ttl / 1000),
      }),
  });

  await app.register(multipart, {
    limits: {
      fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024,
      files: 1,
      fields: 5,
      fieldSize: 16 * 1024,
      parts: 8,
    },
  });

  app.setNotFoundHandler((request, reply) => {
    void reply
      .code(404)
      .send(apiError('NOT_FOUND', `Route ${request.method} ${redactUrl(request.url)} not found.`));
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ApiError) {
      void reply.code(error.status).send(apiError(error.code, error.message, error.details));
      return;
    }
    const status =
      typeof error === 'object' && error !== null && 'statusCode' in error
        ? Number(error.statusCode)
        : 500;
    const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : '';
    // Multipart answers 413 for every limit: only an oversized file is FILE_TOO_LARGE.
    if (status === 413 && code !== 'FST_REQ_FILE_TOO_LARGE') {
      void reply
        .code(400)
        .send(apiError('VALIDATION_ERROR', 'Send one file and the "to" and "options" fields.'));
      return;
    }
    if (status === 413) {
      void reply.code(413).send(
        apiError('FILE_TOO_LARGE', `File exceeds ${env.MAX_FILE_SIZE_MB} MB limit.`, {
          limit: env.MAX_FILE_SIZE_MB * 1024 * 1024,
        }),
      );
      return;
    }
    if (status >= 400 && status < 500) {
      const message = error instanceof Error ? error.message : 'Bad request.';
      void reply.code(status).send(apiError('VALIDATION_ERROR', message));
      return;
    }
    request.log.error({ err: error }, 'unhandled error');
    report(error);
    void reply.code(500).send(apiError('INTERNAL', 'Internal server error.'));
  });

  await app.register(
    async (v1) => {
      await v1.register(healthRoutes(ctx));
      await v1.register(formatRoutes(ctx));
      await v1.register(convertRoutes(ctx));
      await v1.register(jobRoutes(ctx));
      await v1.register(fileRoutes(ctx));
    },
    { prefix: '/v1' },
  );

  const timer = setInterval(() => {
    cleanup(ctx).catch((error: unknown) => app.log.error({ err: error }, 'cleanup failed'));
  }, CLEANUP_EVERY_MS);
  timer.unref();
  app.addHook('onClose', async () => {
    clearInterval(timer);
    await ctx.queue.close();
  });

  return app;
}
