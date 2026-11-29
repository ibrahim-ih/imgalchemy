'use client';

import { inputFormats } from '@imgalchemy/formats';
import { CircleAlert, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useQueue } from '@/lib/store.ts';

const SUPPORTED = inputFormats()
  .map((f) => f.label)
  .join(', ');

/** Friendly message for files we can't read, listing what we support (section 5.2). */
export function RejectedNotice() {
  const t = useTranslations();
  const rejected = useQueue((s) => s.rejected);
  const dismiss = useQueue((s) => s.dismissRejected);
  if (rejected.length === 0) return null;

  const reason = {
    unsupported: t('rejected.unsupported'),
    empty: t('rejected.empty'),
    unreadable: t('rejected.unreadable'),
  };

  return (
    <div
      role="alert"
      className="flex w-full gap-3 rounded-(--radius-card) border border-red-200 bg-red-50 p-4 text-sm text-red-950 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
    >
      <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{t('rejected.title', { count: rejected.length })}</p>
        <ul className="mt-1 list-inside list-disc">
          {rejected.slice(0, 5).map((r) => (
            <li key={r.id} className="truncate">
              <bdi>{r.name}</bdi> — {reason[r.reason]}
            </li>
          ))}
        </ul>
        {rejected.length > 5 && (
          <p className="mt-1">{t('rejected.more', { count: rejected.length - 5 })}</p>
        )}
        <p className="mt-2 text-red-900 dark:text-red-200">
          {t('rejected.supported', { formats: SUPPORTED })}
        </p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t('rejected.dismiss')}
        className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-accent dark:hover:bg-red-900"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
