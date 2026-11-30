'use client';

import { getFormat, isFormatId } from '@imgalchemy/formats';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { LOCAL_TARGETS } from '@/lib/engine/capabilities.ts';
import { targetFor, useQueue } from '@/lib/store.ts';

/** Target format picker and the Convert / Cancel button for the whole queue. */
export function ConvertBar() {
  const t = useTranslations();
  const selectId = useId();
  const items = useQueue((s) => s.items);
  const target = useQueue(targetFor);
  const converting = useQueue((s) => s.converting);
  const setTarget = useQueue((s) => s.setTarget);
  const convertAll = useQueue((s) => s.convertAll);
  const cancel = useQueue((s) => s.cancel);

  const todo = items.filter(
    (i) => i.conversion.status === 'idle' || i.conversion.status === 'error',
  ).length;
  const done = items.filter((i) => i.conversion.status === 'done').length;

  return (
    <div className="mb-3 flex flex-wrap items-center gap-3 rounded-(--radius-card) border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
      <label htmlFor={selectId} className="text-sm font-medium">
        {t('convert.target')}
      </label>
      <select
        id={selectId}
        value={target}
        disabled={converting}
        onChange={(e) => {
          if (isFormatId(e.target.value)) setTarget(e.target.value);
        }}
        className="min-h-11 rounded-lg border border-zinc-300 bg-white px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900"
      >
        {LOCAL_TARGETS.map((id) => (
          <option key={id} value={id}>
            {getFormat(id).label}
          </option>
        ))}
      </select>
      <div className="ms-auto flex items-center gap-3">
        {converting && (
          <p className="text-sm text-zinc-600 tabular-nums dark:text-zinc-400" aria-live="polite">
            {t('convert.progress', { done, total: items.length })}
          </p>
        )}
        {converting ? (
          <button
            type="button"
            onClick={cancel}
            className="flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 px-4 text-sm font-semibold hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-accent dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            {t('convert.cancel')}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void convertAll()}
            disabled={todo === 0}
            className="flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {todo === 0 ? t('convert.allDone') : t('convert.button', { count: todo })}
            <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
