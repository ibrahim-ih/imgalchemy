'use client';

import { getFormat } from '@imgalchemy/formats';
import { TriangleAlert, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { memo } from 'react';

import { formatBytes, formatDimensions } from '@/lib/format.ts';
import { type QueueItem, useQueue } from '@/lib/store.ts';

import { FormatChip } from './FormatChip.tsx';

export const FileCard = memo(function FileCard({ item }: { item: QueueItem }) {
  const t = useTranslations();
  const locale = useLocale();
  const remove = useQueue((s) => s.remove);
  const setDimensions = useQueue((s) => s.setDimensions);
  const dropPreview = useQueue((s) => s.dropPreview);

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
      </div>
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
