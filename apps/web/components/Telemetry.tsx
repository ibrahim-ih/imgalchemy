'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';

import {
  analyticsEnabled,
  startAnalytics,
  stopAnalytics,
  track,
  trackPageview,
} from '@/lib/analytics.ts';
import { readConsent, subscribeConsent } from '@/lib/consent.ts';
import { installErrorCapture } from '@/lib/monitoring.ts';
import { queueEvents } from '@/lib/queueEvents.ts';
import { useQueue } from '@/lib/store.ts';

import type { ConsentText } from './ConsentBanner.tsx';

// Only first visits need it: kept out of the page's main JavaScript.
const ConsentBanner = dynamic(() => import('./ConsentBanner.tsx').then((m) => m.ConsentBanner), {
  ssr: false,
});

/**
 * Page views, the converter's events (spec §15), the analytics consent banner and browser error
 * capture (§19.4). Sends nothing to Google Analytics before the visitor accepts.
 */
export function Telemetry({ consentText }: { consentText: ConsentText }) {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => undefined);

  useEffect(() => {
    installErrorCapture();
  }, []);

  useEffect(() => {
    if (consent === 'granted') startAnalytics();
    else if (consent === 'denied') stopAnalytics();
  }, [consent]);

  useEffect(() => {
    if (consent !== 'granted') return;
    const starts = new Map<string, number>();
    return useQueue.subscribe((next, prev) => {
      for (const event of queueEvents(prev, next, performance.now(), starts)) track(event);
    });
  }, [consent]);

  useEffect(() => {
    if (consent === 'granted') trackPageview();
  }, [pathname, consent]);

  // undefined: not hydrated yet; null: no answer (or it expired).
  if (!analyticsEnabled() || consent !== null) return null;
  return <ConsentBanner text={consentText} />;
}

/** Sends one event when a page is shown (e.g. `pair_page_view` on the pair pages). */
export function TrackPairView({ pair }: { pair: string }) {
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => undefined);
  useEffect(() => {
    if (consent === 'granted') track({ name: 'pair_page_view', props: { pair } });
  }, [pair, consent]);
  return null;
}
