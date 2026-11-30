'use client';

import { Cloud } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation.ts';
import { useQueue } from '@/lib/store.ts';

/**
 * Spec §5.1: asked before anything leaves the device. "N files need our secure server. They're
 * deleted within 1 hour." Continue / Skip these files; the answer lasts for the session.
 */
export function CloudNotice() {
  const t = useTranslations();
  const waiting = useQueue(
    (s) => s.items.filter((i) => i.conversion.status === 'awaitingConsent').length,
  );
  const setCloudConsent = useQueue((s) => s.setCloudConsent);
  if (waiting === 0) return null;

  return (
    <section
      aria-labelledby="cloud-notice-title"
      className="mb-3 rounded-(--radius-card) border border-sky-200 bg-sky-50 p-3 text-sm text-sky-950 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-50"
    >
      <p id="cloud-notice-title" className="flex items-start gap-2">
        <Cloud className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          {t('cloud.notice', { count: waiting })}{' '}
          <Link href="/formats" className="font-medium underline underline-offset-2">
            {t('cloud.learnMore')}
          </Link>
        </span>
      </p>
      <div className="mt-3 flex flex-wrap gap-2 ps-6">
        <button
          type="button"
          onClick={() => setCloudConsent('granted')}
          className="min-h-11 rounded-lg bg-accent px-4 font-semibold text-white hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {t('cloud.continue')}
        </button>
        <button
          type="button"
          onClick={() => setCloudConsent('denied')}
          className="min-h-11 rounded-lg border border-sky-300 px-4 font-semibold hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-accent dark:border-sky-800 dark:hover:bg-sky-900"
        >
          {t('cloud.skip', { count: waiting })}
        </button>
      </div>
    </section>
  );
}
