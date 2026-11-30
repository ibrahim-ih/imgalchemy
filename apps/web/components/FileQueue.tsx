'use client';

import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { type QueueItem, useQueue } from '@/lib/store.ts';

import { ConvertBar } from './ConvertBar.tsx';
import { FileCard } from './FileCard.tsx';

/** Above this many files the list is virtualized (section 6.2). */
const VIRTUALIZE_ABOVE = 50;
/** Soft warning above this many files in one batch (section 10). */
const MANY_FILES = 500;
const ROW_HEIGHT = 88; // card (80) + gap (8)

export function FileQueue() {
  const t = useTranslations();
  const items = useQueue((s) => s.items);
  const clear = useQueue((s) => s.clear);
  const [announcement, setAnnouncement] = useState('');
  const previousCount = useRef(0);

  useEffect(() => {
    const added = items.length - previousCount.current;
    previousCount.current = items.length;
    if (added > 0) setAnnouncement(t('queue.added', { count: added }));
  }, [items.length, t]);

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {items.length > 0 && (
        <section aria-labelledby="queue-title" className="w-full">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 id="queue-title" className="text-base font-semibold">
              {t('queue.title', { count: items.length })}
            </h2>
            <button
              type="button"
              onClick={clear}
              className="min-h-11 rounded-lg px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-accent dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {t('queue.clear')}
            </button>
          </div>
          <ConvertBar />
          {items.length > MANY_FILES && (
            <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
              {t('queue.manyFiles', { count: items.length })}
            </p>
          )}
          {items.length > VIRTUALIZE_ABOVE ? (
            <VirtualList items={items} />
          ) : (
            <PlainList items={items} />
          )}
        </section>
      )}
    </>
  );
}

function PlainList({ items }: { items: QueueItem[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.id}>
          <FileCard item={item} />
        </li>
      ))}
    </ul>
  );
}

function VirtualList({ items }: { items: QueueItem[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const update = () =>
      setOffset((listRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const virtualizer = useWindowVirtualizer({
    count: items.length,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
    scrollMargin: offset,
  });

  return (
    <ul ref={listRef} className="relative" style={{ height: virtualizer.getTotalSize() }}>
      {virtualizer.getVirtualItems().map((row) => {
        const item = items[row.index];
        if (!item) return null;
        return (
          <li
            key={item.id}
            data-index={row.index}
            // Only visible rows are in the DOM: tell assistive tech the real list size.
            aria-setsize={items.length}
            aria-posinset={row.index + 1}
            className="absolute inset-x-0 top-0"
            style={{ transform: `translateY(${row.start - virtualizer.options.scrollMargin}px)` }}
          >
            <FileCard item={item} />
          </li>
        );
      })}
    </ul>
  );
}
