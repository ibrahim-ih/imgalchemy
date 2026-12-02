import { listFormats } from '@imgalchemy/formats';
import type { FastifyPluginAsync } from 'fastify';

import type { ApiContext } from '../context.ts';

/** GET /formats: what this server converts (registry + this build's codecs) and its limits. */
export function formatRoutes(ctx: ApiContext): FastifyPluginAsync {
  return async (app) => {
    app.get('/formats', async () => ({
      formats: listFormats().map((f) => ({
        id: f.id,
        label: f.label,
        read: ctx.capabilities.decode.has(f.id),
        write: ctx.capabilities.encode.has(f.id),
      })),
      limits: {
        maxFileSize: ctx.env.MAX_FILE_SIZE_MB * 1024 * 1024,
        maxPixels: ctx.env.MAX_PIXELS,
        fileTtlSeconds: ctx.env.FILE_TTL_SECONDS,
        dailyQuota: ctx.env.FREE_DAILY_QUOTA,
      },
    }));
  };
}
