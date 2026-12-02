import { describe, expect, it } from 'vitest';

import { type AnalyticsConfig, analyticsEnabled, buildRequest } from './analytics.ts';
import { scrubFileNames } from './monitoring.ts';
import { queueEvents } from './queueEvents.ts';
import { originOf } from './security.ts';
import type { QueueItem, QueueState } from './store.ts';

const page = {
  href: 'https://imgalchemy.com/fr/heic-to-jpg?utm=x#lang-auto',
  referrer: 'https://www.google.com/search?q=heic',
  language: 'fr-FR',
  title: 'Convertir HEIC en JPG',
  screen: '1440x900',
};

describe('analytics requests (spec §15)', () => {
  const event = { name: 'file_added', props: { from: 'heic', count: 3 } } as const;

  it('are off until a provider, host and site are set', () => {
    expect(analyticsEnabled({ provider: '', host: '', site: '' })).toBe(false);
    expect(
      buildRequest({ provider: 'umami', host: 'https://cloud.umami.is', site: '' }, page),
    ).toBe(null);
  });

  it('use the Umami API without query strings or fragments', () => {
    const umami: AnalyticsConfig = {
      provider: 'umami',
      host: 'https://cloud.umami.is',
      site: 'abc',
    };
    const request = buildRequest(umami, page, event);
    expect(request?.url).toBe('https://cloud.umami.is/api/send');
    const body = JSON.parse(String(request?.init.body)) as { payload: Record<string, unknown> };
    expect(body.payload).toMatchObject({
      website: 'abc',
      hostname: 'imgalchemy.com',
      url: '/fr/heic-to-jpg',
      referrer: 'https://www.google.com/search',
      name: 'file_added',
      data: { from: 'heic', count: 3 },
    });
    expect(request?.init.credentials).toBeUndefined();
  });

  it('use the Plausible API with a preflight-free body', () => {
    const plausible: AnalyticsConfig = {
      provider: 'plausible',
      host: 'https://plausible.io',
      site: 'imgalchemy.com',
    };
    const pageview = buildRequest(plausible, page);
    expect(pageview?.url).toBe('https://plausible.io/api/event');
    expect(pageview?.init.headers).toEqual({ 'content-type': 'text/plain' });
    expect(JSON.parse(String(pageview?.init.body))).toEqual({
      name: 'pageview',
      url: 'https://imgalchemy.com/fr/heic-to-jpg',
      domain: 'imgalchemy.com',
      referrer: 'https://www.google.com/search',
    });
  });
});

const item = (id: string, format: string, conversion: QueueItem['conversion'], size = 1000) =>
  ({
    id,
    file: { size, name: `holiday-${id}.${format}` },
    format,
    where: null,
    conversion,
  }) as unknown as QueueItem;

const snapshot = (
  items: QueueItem[],
  cloudConsent: QueueState['cloudConsent'] = 'ask',
): Pick<QueueState, 'items' | 'target' | 'cloudConsent'> => ({
  items,
  target: 'webp',
  cloudConsent,
});

describe('queue events', () => {
  it('count added and queued files per format, never with names', () => {
    const starts = new Map<string, number>();
    const events = queueEvents(
      snapshot([]),
      snapshot([
        item('a', 'png', { status: 'queued' }),
        item('b', 'png', { status: 'queued' }),
        item('c', 'psd', { status: 'queued' }),
      ]),
      0,
      starts,
    );
    expect(events).toEqual([
      { name: 'file_added', props: { from: 'png', count: 2 } },
      { name: 'file_added', props: { from: 'psd', count: 1 } },
      { name: 'convert_started', props: { from: 'png', to: 'webp', engine: 'device', count: 2 } },
      { name: 'convert_started', props: { from: 'psd', to: 'webp', engine: 'cloud', count: 1 } },
    ]);
    expect(JSON.stringify(events)).not.toContain('holiday');
  });

  it('time finished conversions and report error codes', () => {
    const starts = new Map<string, number>();
    const converting = snapshot([
      item('a', 'png', { status: 'converting' }),
      item('b', 'gif', { status: 'converting' }),
    ]);
    queueEvents(
      snapshot([item('a', 'png', { status: 'queued' }), item('b', 'gif', { status: 'queued' })]),
      converting,
      100,
      starts,
    );
    const done = { status: 'done', format: 'webp', size: 250, blob: new Blob(), url: '' } as const;
    const events = queueEvents(
      converting,
      snapshot([item('a', 'png', done), item('b', 'gif', { status: 'error', problem: 'corrupt' })]),
      450,
      starts,
    );
    expect(events).toEqual([
      {
        name: 'convert_done',
        props: { from: 'png', to: 'webp', engine: 'device', ms: 350, savedPct: 75 },
      },
      { name: 'convert_error', props: { code: 'corrupt' } },
    ]);
    expect(starts.size).toBe(0);
  });

  it('report the answer to the cloud notice', () => {
    const starts = new Map<string, number>();
    expect(queueEvents(snapshot([]), snapshot([], 'granted'), 0, starts)).toEqual([
      { name: 'cloud_notice', props: { action: 'continue' } },
    ]);
    expect(queueEvents(snapshot([]), snapshot([], 'denied'), 0, starts)).toEqual([
      { name: 'cloud_notice', props: { action: 'skip' } },
    ]);
  });
});

describe('error reports (spec §19.4)', () => {
  it('never carry file names', () => {
    expect(scrubFileNames('Cannot decode holiday-photo.heic (12 MB)')).toBe(
      'Cannot decode [file] (12 MB)',
    );
    expect(scrubFileNames('Failed to fetch https://api.example.com/v1/jobs')).toContain(
      'api.example.com',
    );
  });

  it('allow the DSN ingest host, without the key', () => {
    expect(originOf('https://k3y@o123.ingest.sentry.io/456')).toBe('https://o123.ingest.sentry.io');
  });
});
