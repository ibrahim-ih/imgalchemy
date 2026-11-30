'use client';

import { getFormat } from '@imgalchemy/formats';
import {
  CircleAlert,
  CircleSlash,
  CircleStop,
  Download,
  Info,
  LoaderCircle,
  RotateCcw,
  TriangleAlert,
  X,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { memo } from 'react';

import { formatBytes, formatDimensions } from '@/lib/format.ts';
import { sizeChange } from '@/lib/naming.ts';
import { type Conversion, type ConversionProblem, type QueueItem, useQueue } from '@/lib/store.ts';

import { FormatChip } from './FormatChip.tsx';

export const FileCard = memo(function FileCard({
  item,
  downloadName,
}: {
  item: QueueItem;
  /** From the rename pattern, unique in the list (null until converted). */
  downloadName: string | null;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const remove = useQueue((s) => s.remove);
  const setDimensions = useQueue((s) => s.setDimensions);
  const dropPreview = useQueue((s) => s.dropPreview);
  const cancelOne = useQueue((s) => s.cancelOne);
  const retry = useQueue((s) => s.retry);
  const markDownloaded = useQueue((s) => s.markDownloaded);
  const { status } = item.conversion;
  const canStop = status === 'queued' || status === 'converting';
  // Retrying only helps when the failure wasn't about the file or the format itself.
  const canRetry =
    status === 'cancelled' ||
    (item.conversion.status === 'error' && item.conversion.problem === 'internal');

  return (
    <div className="flex items-center gap-3 rounded-(--radius-card) border border-zinc-200 bg-white p-3 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
        {item.previewUrl ? (
          // Object URLs can't go through next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.previewUrl}
            alt={item.file.name}
            decoding="async"
            loading="lazy"
            className="size-full object-cover"
            onLoad={(e) =>
              setDimensions(item.id, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)
            }
            onError={() => dropPreview(item.id)}
          />
        ) : (
          <FormatChip format={item.format} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" title={item.file.name}>
          <bdi>{item.file.name}</bdi>
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
          <FormatChip format={item.format} />
          {/* Proportional font: localized units (Arabic, French "Mo") don't suit a monospace font. */}
          <span className="tabular-nums">
            <bdi>{formatBytes(item.file.size, locale)}</bdi>
          </span>
          {item.width !== null && item.height !== null && (
            // Width × height reads left to right in every language.
            <span className="font-mono" dir="ltr">
              {formatDimensions(item.width, item.height, locale)}
            </span>
          )}
          {item.claimed && (
            <span className="text-sky-800 dark:text-sky-300">
              {t('card.detectedAs', { format: getFormat(item.format).label })}
            </span>
          )}
        </p>
        {item.large && (
          <p className="mt-1 flex items-center gap-1 text-xs text-amber-800 dark:text-amber-300">
            <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
            {t('card.large')}
          </p>
        )}
        <ConversionStatus
          conversion={item.conversion}
          format={item.format}
          before={item.file.size}
        />
      </div>
      {canStop && (
        <button
          type="button"
          onClick={() => cancelOne(item.id)}
          aria-label={t('card.stop', { name: item.file.name })}
          className="flex size-11 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-accent dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <CircleStop className="size-5" aria-hidden="true" />
        </button>
      )}
      {canRetry && (
        <button
          type="button"
          onClick={() => retry(item.id)}
          aria-label={t('card.retry', { name: item.file.name })}
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-zinc-300 px-3 text-sm font-semibold hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-accent dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          <RotateCcw className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          <span className="hidden sm:inline">{t('card.retryShort')}</span>
        </button>
      )}
      {item.conversion.status === 'done' && downloadName && (
        <a
          href={item.conversion.url}
          download={downloadName}
          onClick={() => markDownloaded([item.id])}
          aria-label={t('card.download', { name: downloadName })}
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-accent px-3 text-sm font-semibold text-white hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Download className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t('card.downloadShort')}</span>
        </a>
      )}
      <button
        type="button"
        onClick={() => remove(item.id)}
        aria-label={t('card.remove', { name: item.file.name })}
        className="flex size-11 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-accent dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
});

function ConversionStatus({
  conversion,
  format,
  before,
}: {
  conversion: Conversion;
  format: QueueItem['format'];
  /** Size of the original file, for the % saved. */
  before: number;
}) {
  const t = useTranslations();
  const locale = useLocale();
  switch (conversion.status) {
    case 'idle':
      return null;
    case 'queued':
      return <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{t('status.queued')}</p>;
    case 'converting':
      return (
        <p className="mt-1 flex items-center gap-1 text-xs text-violet-900 dark:text-violet-200">
          <LoaderCircle className="size-3.5 shrink-0 animate-spin" aria-hidden="true" />
          {t('status.converting')}
        </p>
      );
    case 'cancelled':
      return (
        <p className="mt-1 flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
          <CircleSlash className="size-3.5 shrink-0" aria-hidden="true" />
          {t('status.cancelled')}
        </p>
      );
    case 'done': {
      const change = sizeChange(before, conversion.size);
      const percent = new Intl.NumberFormat(locale, { style: 'percent' }).format(
        Math.abs(change) / 100,
      );
      return (
        <>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-emerald-800 dark:text-emerald-300">
            <span>{t('status.done', { format: getFormat(conversion.format).label })}</span>
            <span className="tabular-nums">
              <bdi>{formatBytes(conversion.size, locale)}</bdi>
            </span>
            {change < 0 && (
              <span className="font-semibold tabular-nums">{t('status.smaller', { percent })}</span>
            )}
            {change > 0 && (
              // Status is never shown by color only (section 6.4): icon + words.
              <span className="flex items-center gap-1 font-semibold text-amber-800 tabular-nums dark:text-amber-300">
                <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                {t('status.larger', { percent })}
              </span>
            )}
          </p>
          {change > 0 && (
            <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
              {t('status.largerTip')}
            </p>
          )}
          {conversion.frames && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-sky-800 dark:text-sky-300">
              <Info className="size-3.5 shrink-0" aria-hidden="true" />
              {t('status.firstFrame')}
            </p>
          )}
          {conversion.pages && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-sky-800 dark:text-sky-300">
              <Info className="size-3.5 shrink-0" aria-hidden="true" />
              {t('status.firstPage', { pages: conversion.pages })}
            </p>
          )}
        </>
      );
    }
    case 'error':
      return (
        <p className="mt-1 flex items-center gap-1 text-xs text-red-800 dark:text-red-300">
          <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          {problemMessage(t, conversion.problem, getFormat(format).label)}
        </p>
      );
  }
}

function problemMessage(
  t: ReturnType<typeof useTranslations>,
  problem: ConversionProblem,
  format: string,
): string {
  switch (problem) {
    case 'corrupt':
      return t('status.problem.corrupt');
    case 'tooLarge':
      return t('status.problem.tooLarge');
    case 'unsupported':
      return t('status.problem.unsupported');
    case 'internal':
      return t('status.problem.internal');
    case 'cloud':
      return t('status.problem.cloud');
    case 'pending':
      return t('status.problem.pending', { format });
  }
}
