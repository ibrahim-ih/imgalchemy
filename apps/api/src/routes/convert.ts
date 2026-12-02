import { randomUUID } from 'node:crypto';
import { open } from 'node:fs/promises';

import { DETECT_BYTES, type FormatId, detect, getFormat, isFormatId } from '@imgalchemy/formats';
import type { FastifyPluginAsync } from 'fastify';

import type { ApiContext } from '../context.ts';
import { checkInput } from '../lib/convert.ts';
import { ApiError } from '../lib/errors.ts';
import { parseOptions } from '../lib/options.ts';
import { hashIp } from '../lib/privacy.ts';

async function readHead(file: string): Promise<Uint8Array> {
  const handle = await open(file, 'r');
  try {
    const head = new Uint8Array(DETECT_BYTES);
    const { bytesRead } = await handle.read(head, 0, DETECT_BYTES, 0);
    return head.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

/**
 * POST /v1/convert (spec §9): multipart `file`, `to`, `options` (JSON). The file is stored under
 * a random id, checked (real format from magic bytes, pixel count from the header), counted
 * against the daily quota, then queued. Answers 202 { jobId, expiresAt }.
 */
export function convertRoutes(ctx: ApiContext): FastifyPluginAsync {
  return async (app) => {
    app.post('/convert', async (request, reply) => {
      const { env, storage, queue, capabilities, quota, now } = ctx;
      const id = randomUUID();
      try {
        let to: unknown;
        let rawOptions = '{}';
        let hasFile = false;
        // Only used as an extension hint for formats without a reliable signature (TGA,
        // TIFF-based RAW like DNG/NEF). Never logged or stored.
        let fileName = '';
        for await (const part of request.parts()) {
          if (part.type === 'file') {
            if (part.fieldname !== 'file' || hasFile) {
              part.file.resume();
              throw new ApiError('VALIDATION_ERROR', 'Send exactly one file, in the "file" field.');
            }
            hasFile = true;
            fileName = part.filename;
            await storage.write(id, 'input', part.file);
          } else if (part.fieldname === 'to') {
            to = part.value;
          } else if (part.fieldname === 'options') {
            rawOptions = String(part.value);
          }
        }
        if (!hasFile) throw new ApiError('VALIDATION_ERROR', 'The "file" field is missing.');
        if (!isFormatId(to)) {
          throw new ApiError('VALIDATION_ERROR', 'The "to" field must be a format id.', {
            field: 'to',
          });
        }
        const target: FormatId = to;

        let options: unknown;
        try {
          options = JSON.parse(rawOptions);
        } catch {
          throw new ApiError('VALIDATION_ERROR', 'The "options" field must be JSON.');
        }
        const parsed = parseOptions(target, options);
        if (!parsed.ok) {
          throw new ApiError('VALIDATION_ERROR', 'Invalid options.', { issues: parsed.issues });
        }

        // Never trust the extension or the sent type: magic bytes only (spec §11).
        const from = detect(await readHead(storage.path(id, 'input')), fileName);
        if (!from || !capabilities.decode.has(from)) {
          throw new ApiError(
            'UNSUPPORTED_INPUT',
            from
              ? `This server can't read ${getFormat(from).label} files yet.`
              : 'This file is not an image format we support.',
            from ? { format: from } : undefined,
          );
        }
        if (!capabilities.encode.has(target)) {
          throw new ApiError(
            'UNSUPPORTED_OUTPUT',
            `This server can't write ${getFormat(target).label} files.`,
            { format: target },
          );
        }
        await checkInput(
          storage.path(id, 'input'),
          from,
          env.MAX_PIXELS,
          ctx.run,
          env.JOB_TIMEOUT_MS,
        );

        const at = now();
        if (
          !(await quota.take(hashIp(request.ip, env.SIGNING_SECRET, at), env.FREE_DAILY_QUOTA, at))
        ) {
          throw new ApiError(
            'QUOTA_EXCEEDED',
            'Daily cloud conversion quota reached. Formats your browser converts still work.',
            { limit: env.FREE_DAILY_QUOTA },
          );
        }

        const expiresAt = at + env.FILE_TTL_SECONDS * 1000;
        await queue.add({
          id,
          from,
          to: target,
          options: parsed.options,
          createdAt: at,
          expiresAt,
        });
        request.log.info({ jobId: id, from, to: target }, 'job queued');
        return await reply
          .code(202)
          .send({ jobId: id, expiresAt: new Date(expiresAt).toISOString() });
      } catch (error) {
        await storage.removeJob(id);
        if (
          error &&
          typeof error === 'object' &&
          'code' in error &&
          error.code === 'FST_REQ_FILE_TOO_LARGE'
        ) {
          const limit = env.MAX_FILE_SIZE_MB * 1024 * 1024;
          throw new ApiError('FILE_TOO_LARGE', `File exceeds ${env.MAX_FILE_SIZE_MB} MB limit.`, {
            limit,
          });
        }
        throw error;
      }
    });
  };
}
