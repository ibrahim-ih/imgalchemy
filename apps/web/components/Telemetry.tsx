'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { analyticsEnabled, track, trackPageview } from '@/lib/analytics.ts';
import { installErrorCapture } from '@/lib/monitoring.ts';
import { queueEvents } from '@/lib/queueEvents.ts';
import { useQueue } from '@/lib/store.ts';

/**
 * Page views, the converter's events (spec §15) and browser error capture (§19.4). Renders
 * nothing, and does nothing when neither analytics nor Sentry is configured.
 */
export function Telemetry() {
  const pathname = usePathname();

  useEffect(() => {
    installErrorCapture();
    if (!analyticsEnabled()) return;
    const starts = new Map<string, number>();
    return useQueue.subscribe((next, prev) => {
      for (const event of queueEvents(prev, next, performance.now(), starts)) track(event);
    });
  }, []);

  useEffect(() => {
    if (analyticsEnabled()) trackPageview();
  }, [pathname]);

  return null;
}

/** Sends one event when a page is shown (e.g. `pair_page_view` on the pair pages). */
export function TrackPairView({ pair }: { pair: string }) {
  useEffect(() => {
    if (analyticsEnabled()) track({ name: 'pair_page_view', props: { pair } });
  }, [pair]);
  return null;
}
