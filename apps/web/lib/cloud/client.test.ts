import { afterEach, describe, expect, it, vi } from 'vitest';

import { CloudError, apiOptions, deleteJob, fetchResult, follow } from './client.ts';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('apiOptions', () => {
  it('keeps the registry options of the target and keepMetadata, nothing else', () => {
    expect(
      apiOptions('jpg', {
        quality: 70,
        progressive: false,
        background: '#000000',
        keepMetadata: false,
        rename: '{name}.{ext}',
        animated: true,
      }),
    ).toEqual({ quality: 70, progressive: false, background: '#000000', keepMetadata: false });
    expect(apiOptions('webp', { quality: 50, background: '#fff' })).toEqual({ quality: 50 });
  });
});

describe('follow (polling fallback, no EventSource here)', () => {
  it('polls with a growing delay until the job ends', async () => {
    const answers = [
      json(200, { id: 'j', status: 'queued', progress: 0 }),
      json(200, { id: 'j', status: 'processing', progress: 60 }),
      json(200, { id: 'j', status: 'done', progress: 100, result: { url: '/v1/files/t' } }),
    ];
    const fetchMock = vi.fn(async (_url: string | URL) => answers.shift() ?? json(500, {}));
    vi.stubGlobal('fetch', fetchMock);
    const updates: number[] = [];
    const job = await follow('j', new AbortController().signal, (j) => updates.push(j.progress));
    expect(job.status).toBe('done');
    expect(updates).toEqual([0, 60, 100]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('http://localhost:4000/v1/jobs/j');
  });

  it('turns API errors into CloudError codes', async () => {
    vi.stubGlobal('fetch', async () =>
      json(404, { error: { code: 'JOB_NOT_FOUND', message: 'No such job.' } }),
    );
    await expect(follow('j', new AbortController().signal, () => undefined)).rejects.toMatchObject({
      code: 'JOB_NOT_FOUND',
    });
  });

  it('reports a network failure as NETWORK and stops when cancelled', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(follow('j', new AbortController().signal, () => undefined)).rejects.toMatchObject({
      code: 'NETWORK',
    });

    vi.stubGlobal('fetch', async () => json(200, { id: 'j', status: 'processing', progress: 1 }));
    const controller = new AbortController();
    const pending = follow('j', controller.signal, () => controller.abort());
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('results and deletion', () => {
  it('downloads the result from the API origin', async () => {
    const fetchMock = vi.fn(async (_url: string | URL) => new Response('img'));
    vi.stubGlobal('fetch', fetchMock);
    const blob = await fetchResult('/v1/files/abc', new AbortController().signal);
    expect(await blob.text()).toBe('img');
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('http://localhost:4000/v1/files/abc');
  });

  it('maps an expired download link', async () => {
    vi.stubGlobal('fetch', async () => json(410, { error: { code: 'JOB_EXPIRED', message: '' } }));
    await expect(fetchResult('/v1/files/x', new AbortController().signal)).rejects.toBeInstanceOf(
      CloudError,
    );
  });

  it('treats an already deleted job as deleted', async () => {
    vi.stubGlobal('fetch', async () => json(404, { error: { code: 'JOB_NOT_FOUND' } }));
    await expect(deleteJob('j')).resolves.toBeUndefined();
    vi.stubGlobal('fetch', async () => json(429, { error: { code: 'RATE_LIMITED', message: '' } }));
    await expect(deleteJob('j')).rejects.toMatchObject({ code: 'RATE_LIMITED' });
  });
});
