import cors from '@fastify/cors';
import { apiError } from '@imgalchemy/types';
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';

import type { Env } from './env.ts';
import { healthRoutes } from './routes/health.ts';

export interface BuildAppOptions {
  env: Env;
  logger?: FastifyServerOptions['logger'];
}

/** Creates the Fastify app without listening, so tests can use `app.inject()`. */
export async function buildApp({ env, logger }: BuildAppOptions): Promise<FastifyInstance> {
  const app = Fastify({
    logger: logger ?? { level: env.LOG_LEVEL },
  });

  await app.register(cors, {
    origin: env.CORS_ORIGINS,
    methods: ['GET', 'POST', 'DELETE'],
  });

  app.setNotFoundHandler((request, reply) => {
    void reply
      .code(404)
      .send(apiError('NOT_FOUND', `Route ${request.method} ${request.url} not found.`));
  });

  app.setErrorHandler((error, request, reply) => {
    const status =
      typeof error === 'object' && error !== null && 'statusCode' in error
        ? Number(error.statusCode)
        : 500;
    if (status >= 400 && status < 500) {
      const message = error instanceof Error ? error.message : 'Bad request.';
      void reply.code(status).send(apiError('VALIDATION_ERROR', message));
      return;
    }
    request.log.error({ err: error }, 'unhandled error');
    void reply.code(500).send(apiError('INTERNAL', 'Internal server error.'));
  });

  await app.register(healthRoutes, { prefix: '/v1' });

  return app;
}
