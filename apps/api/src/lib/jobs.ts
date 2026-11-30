import { getFormat } from '@imgalchemy/formats';

import type { ApiContext } from '../context.ts';
import type { Env } from '../env.ts';
import type { Processor } from '../queue/types.ts';
import { convertImage } from './convert.ts';
import type { LocalStorage } from './storage.ts';

/** Runs a conversion job. The input is deleted as soon as the job ends, whatever happened. */
export function makeProcessor(env: Env, storage: LocalStorage): Processor {
  return async (data, progress) => {
    const file = `output.${getFormat(data.to).extensions[0] ?? data.to}`;
    try {
      await progress(10);
      const output = await convertImage(
        storage.path(data.id, 'input'),
        storage.path(data.id, file),
        data.to,
        data.options,
        { maxPixels: env.MAX_PIXELS, timeoutMs: env.JOB_TIMEOUT_MS },
      );
      return { format: data.to, file, ...output };
    } catch (error) {
      await storage.remove(data.id, file);
      throw error;
    } finally {
      await storage.remove(data.id, 'input');
    }
  };
}

/** Cleanup interval (spec §7.3): every 5 minutes. */
export const CLEANUP_EVERY_MS = 5 * 60 * 1000;

/**
 * Deletes the files of every job past its TTL, and folders with no job at all (crash, restart
 * of the in-process queue) once they are older than the TTL. Returns how many jobs were removed.
 */
export async function cleanup(ctx: ApiContext): Promise<number> {
  const now = ctx.now();
  let removed = 0;
  for (const { jobId, modifiedAt } of await ctx.storage.listJobs()) {
    const state = await ctx.queue.get(jobId);
    const expired = state
      ? now >= state.data.expiresAt
      : now >= modifiedAt + ctx.env.FILE_TTL_SECONDS * 1000;
    if (expired) {
      await ctx.storage.removeJob(jobId);
      await ctx.queue.remove(jobId);
      removed++;
    }
  }
  return removed;
}
