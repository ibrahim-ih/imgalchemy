import { COMMON_OPTIONS, type ConvertOptions, type FormatId, getFormat } from '@imgalchemy/formats';

import { publicEnv } from '../env.ts';

/**
 * Client of the conversion API (spec §7.1 `cloud/client.ts`, §9): upload with progress, job
 * follow-up over SSE (polling as a fallback), result download, deletion. Loaded only when a file
 * needs the secure server.
 */

const API = publicEnv.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');
const API_ORIGIN = new URL(API).origin;

/** An API error code (`@imgalchemy/types`), or NETWORK when the server couldn't be reached. */
export class CloudError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'CloudError';
  }
}

export interface CloudJob {
  id: string;
  status: 'queued' | 'processing' | 'done' | 'error' | 'expired';
  progress: number;
  expiresAt: string;
  result?: { url: string; size: number; width: number; height: number; format: FormatId };
  error?: { code: string; message: string };
}

const abortError = () => new DOMException('Cancelled.', 'AbortError');

function errorFrom(status: number, body: unknown): CloudError {
  const error = (body as { error?: { code?: unknown; message?: unknown; details?: unknown } })
    ?.error;
  if (error && typeof error.code === 'string') {
    return new CloudError(
      error.code,
      String(error.message ?? ''),
      (error.details as Record<string, unknown>) ?? undefined,
    );
  }
  return new CloudError(status >= 500 ? 'INTERNAL' : 'NETWORK', `HTTP ${status}`);
}

/**
 * Only the options the API knows for this output (registry options + keepMetadata). Naming
 * (`rename`) and app-only flags stay in the browser.
 */
export function apiOptions(to: FormatId, options: ConvertOptions): Record<string, unknown> {
  const keys = [...getFormat(to).options, ...COMMON_OPTIONS].map((def) => def.key);
  return Object.fromEntries(
    keys.filter((k) => options[k] !== undefined).map((k) => [k, options[k]]),
  );
}

/** POST /convert with upload progress (0–1). Resolves with the job id. */
export function upload(
  file: File,
  to: FormatId,
  options: ConvertOptions,
  onProgress: (fraction: number) => void,
  signal: AbortSignal,
): Promise<{ jobId: string; expiresAt: string }> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(abortError());
      return;
    }
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API}/convert`);
    xhr.responseType = 'json';
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      if (xhr.status === 202) resolve(xhr.response as { jobId: string; expiresAt: string });
      else reject(errorFrom(xhr.status, xhr.response));
    };
    xhr.onerror = () => reject(new CloudError('NETWORK', 'The server could not be reached.'));
    xhr.onabort = () => reject(abortError());
    signal.addEventListener('abort', () => xhr.abort(), { once: true });
    const form = new FormData();
    form.append('to', to);
    form.append('options', JSON.stringify(apiOptions(to, options)));
    form.append('file', file, file.name);
    xhr.send(form);
  });
}

const finished = (job: CloudJob) => job.status !== 'queued' && job.status !== 'processing';

async function getJob(jobId: string, signal: AbortSignal): Promise<CloudJob> {
  let res: Response;
  try {
    res = await fetch(`${API}/jobs/${encodeURIComponent(jobId)}`, { signal, cache: 'no-store' });
  } catch (error) {
    if (signal.aborted) throw abortError();
    throw new CloudError('NETWORK', error instanceof Error ? error.message : 'Network error.');
  }
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) throw errorFrom(res.status, body);
  return body as CloudJob;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    // Already cancelled: the abort event won't fire again.
    if (signal.aborted) {
      reject(abortError());
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(abortError());
      },
      { once: true },
    );
  });

/** Polls GET /jobs/:id with a growing delay (0.5 s → 3 s) until the job ends. */
async function poll(
  jobId: string,
  signal: AbortSignal,
  onUpdate: (job: CloudJob) => void,
): Promise<CloudJob> {
  for (let delay = 500; ; delay = Math.min(3000, delay * 1.5)) {
    const job = await getJob(jobId, signal);
    onUpdate(job);
    if (finished(job)) return job;
    await sleep(delay, signal);
  }
}

/**
 * Follows a job until it ends: server-sent events (GET /jobs/:id/events), or polling when the
 * stream can't be used (no EventSource, proxy cutting it, connection lost).
 */
export function follow(
  jobId: string,
  signal: AbortSignal,
  onUpdate: (job: CloudJob) => void,
): Promise<CloudJob> {
  if (typeof EventSource === 'undefined') return poll(jobId, signal, onUpdate);
  return new Promise((resolve, reject) => {
    let done = false;
    const source = new EventSource(`${API}/jobs/${encodeURIComponent(jobId)}/events`);
    const stop = () => {
      done = true;
      source.close();
    };
    signal.addEventListener(
      'abort',
      () => {
        stop();
        reject(abortError());
      },
      { once: true },
    );
    source.addEventListener('status', (event) => {
      const job = JSON.parse((event as MessageEvent<string>).data) as CloudJob;
      onUpdate(job);
      if (finished(job)) {
        stop();
        resolve(job);
      }
    });
    source.onerror = () => {
      if (done) return;
      stop();
      poll(jobId, signal, onUpdate).then(resolve, reject);
    };
  });
}

/** Downloads the converted file (signed URL from the job result). */
export async function fetchResult(url: string, signal: AbortSignal): Promise<Blob> {
  let res: Response;
  try {
    res = await fetch(new URL(url, API_ORIGIN), { signal, cache: 'no-store' });
  } catch (error) {
    if (signal.aborted) throw abortError();
    throw new CloudError('NETWORK', error instanceof Error ? error.message : 'Network error.');
  }
  if (!res.ok) throw errorFrom(res.status, await res.json().catch(() => null));
  return res.blob();
}

/** DELETE /jobs/:id ("Delete my file now"). A job already gone counts as deleted. */
export async function deleteJob(jobId: string): Promise<void> {
  const res = await fetch(`${API}/jobs/${encodeURIComponent(jobId)}`, { method: 'DELETE' }).catch(
    () => {
      throw new CloudError('NETWORK', 'The server could not be reached.');
    },
  );
  if (!res.ok && res.status !== 404)
    throw errorFrom(res.status, await res.json().catch(() => null));
}
