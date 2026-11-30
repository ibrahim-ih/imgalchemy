import { type FormatId, getFormat, isFormatId } from '@imgalchemy/formats';
import { create } from 'zustand';

import { LOCAL_ENCODABLE } from './engine/capabilities.ts';
import { planConversion } from './engine/router.ts';
import { inspectFile } from './inspect.ts';

/** Why a file couldn't be converted, as shown on its card. */
export type ConversionProblem =
  | 'corrupt'
  | 'tooLarge'
  | 'unsupported'
  | 'internal'
  /** Needs the secure cloud (roadmap step 11). */
  | 'cloud'
  /** The local codec for this format isn't shipped yet (roadmap step 8). */
  | 'pending';

export type Conversion =
  | { status: 'idle' }
  | { status: 'queued' }
  | { status: 'converting' }
  | { status: 'done'; url: string; name: string; size: number; format: FormatId }
  | { status: 'error'; problem: ConversionProblem };

export interface QueueItem {
  id: string;
  file: File;
  /** Real format from the magic bytes. */
  format: FormatId;
  /** Format the extension claims, when it differs. */
  claimed: FormatId | null;
  large: boolean;
  /** Object URL for the thumbnail, when the browser can show the format. */
  previewUrl: string | null;
  width: number | null;
  height: number | null;
  conversion: Conversion;
}

export interface RejectedFile {
  id: string;
  name: string;
  reason: 'unsupported' | 'empty' | 'unreadable';
}

interface QueueState {
  items: QueueItem[];
  rejected: RejectedFile[];
  /** The format the user picked; null = smart default (see `targetFor`). */
  target: FormatId | null;
  /** True while a batch is being converted. */
  converting: boolean;
  setTarget: (format: FormatId) => void;
  /** Converts every file that isn't converted yet. */
  convertAll: () => Promise<void>;
  /** Stops the batch: queued files go back to idle, running conversions are killed. */
  cancel: () => void;
  addFiles: (files: Iterable<File>) => Promise<void>;
  setDimensions: (id: string, width: number, height: number) => void;
  /** The browser could not show the thumbnail after all (e.g. AVIF on an old browser). */
  dropPreview: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  dismissRejected: () => void;
}

const revoke = (url: string | null) => {
  if (url) URL.revokeObjectURL(url);
};

const outputUrl = (item: QueueItem) =>
  item.conversion.status === 'done' ? item.conversion.url : null;

const LAST_TARGET_KEY = 'imgalchemy:target';

function readLastTarget(): FormatId | null {
  try {
    const value = localStorage.getItem(LAST_TARGET_KEY);
    return isFormatId(value) && LOCAL_ENCODABLE.has(value) ? value : null;
  } catch {
    return null;
  }
}

function saveLastTarget(format: FormatId) {
  try {
    localStorage.setItem(LAST_TARGET_KEY, format);
  } catch {
    // Private mode or blocked storage: the default is good enough.
  }
}

/**
 * Smart default target (section 3, rule 3): the last format used, otherwise JPG for
 * HEIC/AVIF/WebP inputs (the "make it open everywhere" case) and WebP for the rest.
 */
export function defaultTarget(first: FormatId | undefined, last: FormatId | null): FormatId {
  if (last) return last;
  return first === 'heic' || first === 'avif' || first === 'webp' ? 'jpg' : 'webp';
}

/** Output file name: same base name, new extension. */
export function outputName(name: string, to: FormatId): string {
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  return `${base}.${getFormat(to).extensions[0] ?? to}`;
}

const PROBLEM_BY_CODE: Record<string, ConversionProblem> = {
  CORRUPT_FILE: 'corrupt',
  TOO_MANY_PIXELS: 'tooLarge',
  UNSUPPORTED_PAIR: 'unsupported',
};

/** One controller per batch; aborting it stops every conversion of that batch. */
let batch: AbortController | null = null;

export const useQueue = create<QueueState>()((set, get) => ({
  items: [],
  rejected: [],
  target: null,
  converting: false,

  setTarget: (format) => {
    saveLastTarget(format);
    // Results for the old target no longer match what the user asked for.
    for (const item of get().items) revoke(outputUrl(item));
    set((s) => ({
      target: format,
      items: s.items.map((i) =>
        i.conversion.status === 'done' || i.conversion.status === 'error'
          ? { ...i, conversion: { status: 'idle' } }
          : i,
      ),
    }));
  },

  convertAll: async () => {
    if (get().converting) return;
    const to = targetFor(get());
    const todo = get().items.filter(
      (i) => i.conversion.status === 'idle' || i.conversion.status === 'error',
    );
    if (todo.length === 0) return;

    const controller = new AbortController();
    batch = controller;
    const update = (id: string, conversion: Conversion) =>
      set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, conversion } : i)) }));

    set((s) => ({
      converting: true,
      items: s.items.map((i) =>
        todo.includes(i) ? { ...i, conversion: { status: 'queued' } } : i,
      ),
    }));

    // The engine (workers, codecs) is only downloaded once the user converts something.
    const [{ convertLocally }, { poolSize }] = await Promise.all([
      import('./engine/convert.ts'),
      import('./engine/pool.ts'),
    ]);

    const convertOne = async (item: QueueItem) => {
      if (controller.signal.aborted) return;
      // The file may have been removed while it waited.
      if (!get().items.some((i) => i.id === item.id)) return;
      const plan = planConversion(item.format, to, {});
      if (plan.kind !== 'local') {
        const problem = plan.kind === 'impossible' ? 'unsupported' : plan.kind;
        update(item.id, { status: 'error', problem });
        return;
      }
      update(item.id, { status: 'converting' });
      try {
        const result = await convertLocally(
          item.file,
          item.format,
          to,
          plan.engine,
          {},
          controller.signal,
        );
        const blob = new Blob([result.output], { type: result.mime });
        if (!get().items.some((i) => i.id === item.id)) return;
        update(item.id, {
          status: 'done',
          url: URL.createObjectURL(blob),
          name: outputName(item.file.name, to),
          size: blob.size,
          format: to,
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        const code = error instanceof Error && 'code' in error ? String(error.code) : '';
        update(item.id, { status: 'error', problem: PROBLEM_BY_CODE[code] ?? 'internal' });
      }
    };

    // Feed the pool a few files at a time, so 500 files aren't all read into memory at once.
    const queue = [...todo];
    const lanes = Array.from({ length: poolSize() + 1 }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) await convertOne(item);
    });
    await Promise.all(lanes);

    if (batch === controller) {
      batch = null;
      set({ converting: false });
    }
  },

  cancel: () => {
    batch?.abort();
    batch = null;
    set((s) => ({
      converting: false,
      items: s.items.map((i) =>
        i.conversion.status === 'queued' || i.conversion.status === 'converting'
          ? { ...i, conversion: { status: 'idle' } }
          : i,
      ),
    }));
  },

  addFiles: async (files) => {
    const list = [...files];
    const results = await Promise.all(
      list.map(async (file) => ({ file, info: await inspectFile(file) })),
    );
    const items: QueueItem[] = [];
    const rejected: RejectedFile[] = [];
    for (const { file, info } of results) {
      const id = crypto.randomUUID();
      if (!info.ok) {
        rejected.push({ id, name: file.name, reason: info.reason });
        continue;
      }
      items.push({
        id,
        file,
        format: info.format,
        claimed: info.claimed,
        large: info.large,
        previewUrl: info.displayable ? URL.createObjectURL(file) : null,
        width: null,
        height: null,
        conversion: { status: 'idle' },
      });
    }
    set((s) => ({ items: [...s.items, ...items], rejected: [...s.rejected, ...rejected] }));
  },

  setDimensions: (id, width, height) =>
    set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, width, height } : i)) })),

  dropPreview: (id) =>
    set((s) => ({
      items: s.items.map((i) => {
        if (i.id !== id) return i;
        revoke(i.previewUrl);
        return { ...i, previewUrl: null };
      }),
    })),

  remove: (id) => {
    const item = get().items.find((i) => i.id === id);
    if (item) {
      revoke(item.previewUrl);
      revoke(outputUrl(item));
    }
    set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
  },

  clear: () => {
    get().cancel();
    for (const item of get().items) {
      revoke(item.previewUrl);
      revoke(outputUrl(item));
    }
    set({ items: [], rejected: [] });
  },

  dismissRejected: () => set({ rejected: [] }),
}));

/** The target in effect: the user's pick, else the smart default. */
export function targetFor(state: Pick<QueueState, 'items' | 'target'>): FormatId {
  return state.target ?? defaultTarget(state.items[0]?.format, readLastTarget());
}
