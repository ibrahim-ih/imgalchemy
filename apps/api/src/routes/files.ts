import { getFormat } from '@imgalchemy/formats';
import type { FastifyPluginAsync } from 'fastify';

import { type ApiContext, publicStatus } from '../context.ts';
import { ApiError } from '../lib/errors.ts';
import { verifyFileToken } from '../lib/signing.ts';

/** GET /files/:token: the converted file, only with a valid, unexpired signed token. */
export function fileRoutes(ctx: ApiContext): FastifyPluginAsync {
  return async (app) => {
    app.get<{ Params: { token: string } }>('/files/:token', async (request, reply) => {
      const now = ctx.now();
      const check = verifyFileToken(request.params.token, ctx.env.SIGNING_SECRET, now);
      if (!check.ok) {
        throw check.reason === 'expired'
          ? new ApiError('JOB_EXPIRED', 'This download link has expired.')
          : new ApiError('NOT_FOUND', 'Invalid download link.');
      }
      const state = await ctx.queue.get(check.claim.jobId);
      if (!state || !state.result) throw new ApiError('JOB_NOT_FOUND', 'No such file.');
      if (publicStatus(state, now) === 'expired') {
        throw new ApiError('JOB_EXPIRED', 'This file was deleted after its time limit.');
      }
      const size = await ctx.storage.size(state.data.id, state.result.file);
      if (size === null) throw new ApiError('JOB_NOT_FOUND', 'This file was deleted.');
      const format = getFormat(state.result.format);
      return reply
        .header('content-type', format.mime[0] ?? 'application/octet-stream')
        .header('content-length', size)
        .header(
          'content-disposition',
          `attachment; filename="imgalchemy.${format.extensions[0] ?? format.id}"`,
        )
        .header('cache-control', 'private, no-store')
        .header('x-content-type-options', 'nosniff')
        .send(ctx.storage.read(state.data.id, state.result.file));
    });
  };
}
