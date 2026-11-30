import { type FormatId, getFormat, isFormatId } from '@imgalchemy/formats';
import { create } from 'zustand';

import { LOCAL_ENCODABLE } from './engine/capabilities.ts';
import type * as Engine from './engine/convert.ts';
import { planConversion } from './engine/router.ts';
import { inspectFile } from './inspect.ts';
import { cleanPattern, renderName, uniqueNames } from './naming.ts';
import {
  type OptionValue,
  type Settings,
  optionsFor,
  sanitizeSettings,
  sanitizeValue,
  visibleOptions,
} from './settings.ts';

/** Why a file couldn't be converted, as shown on its card. */
export type ConversionProblem =
  | 'corrupt'
  | 'tooLarge'
  | 'unsupported'
  | 'internal'
  /** Needs the secure cloud (roadmap step 11). */
  | 'cloud'
  /** The local codec for this format isn't shipped yet. */
  | 'pending';

export type Conversion =
  | { status: 'idle' }
  | { status: 'queued' }
  | { status: 'converting' }
  /** Stopped by the user: auto-convert leaves it alone until Retry or Convert. */
  | { status: 'cancelled' }
  /** The name isn't stored: it follows the rename pattern (see `downloadNames`). */
  | {
      status: 'done';
      blob: Blob;
      url: string;
      size: number;
      format: FormatId;
      /** Pages in a multi-page input (TIFF): only the first one was converted. */
      pages?: number;
      /** Frames in an animated input (GIF): only the first one was kept. */
      frames?: number;
    }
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
  /** The current result was downloaded (alone or in a ZIP): no leave-page warning for it. */
  downloaded: boolean;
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
  /** Output settings per format (spec §8.3), remembered on the device. */
  settings: Settings;
  /** Section 3, rule 4: convert as soon as files and a target exist (default on). */
  autoConvert: boolean;
  /** Output name pattern (spec §8.3), e.g. "{name}.{ext}". Naming only: nothing re-runs. */
  rename: string;
  /** True while files are being converted. */
  converting: boolean;
  setTarget: (format: FormatId) => void;
  setOption: (format: FormatId, key: string, value: OptionValue) => void;
  resetOptions: (format: FormatId) => void;
  setAutoConvert: (on: boolean) => void;
  setRename: (pattern: string) => void;
  markDownloaded: (ids: readonly string[]) => void;
  /** Converts every file that has no result yet (Convert button). */
  convertAll: () => void;
  /** Converts the new files only (what auto-convert runs): failed and cancelled files wait. */
  convertNew: () => void;
  /** Converts one file again (Retry). */
  retry: (id: string) => void;
  /** Stops everything: queued and running files become "cancelled". */
  cancel: () => void;
  /** Stops one file. */
  cancelOne: (id: string) => void;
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
const SETTINGS_KEY = 'imgalchemy:settings';

function readStorage(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null; // Private mode or blocked storage: the defaults are good enough.
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Same as above: nothing to remember, nothing breaks.
  }
}

function readLastTarget(): FormatId | null {
  const value = readStorage(LAST_TARGET_KEY);
  return isFormatId(value) && LOCAL_ENCODABLE.has(value) ? value : null;
}

interface StoredSettings {
  settings: Settings;
  autoConvert: boolean;
  rename: string;
}

export function parseStoredSettings(json: string | null): StoredSettings {
  try {
    const raw: unknown = json ? JSON.parse(json) : null;
    const record = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    return {
      settings: sanitizeSettings(record.formats),
      autoConvert: record.autoConvert !== false,
      rename: cleanPattern(record.rename),
    };
  } catch {
    return { settings: {}, autoConvert: true, rename: cleanPattern(null) };
  }
}

function saveSettings({ settings, autoConvert, rename }: StoredSettings) {
  writeStorage(SETTINGS_KEY, JSON.stringify({ formats: settings, autoConvert, rename }));
}

/**
 * Smart default target (section 3, rule 3): the last format used, otherwise JPG for
 * HEIC/AVIF/WebP inputs (the "make it open everywhere" case) and WebP for the rest.
 */
export function defaultTarget(first: FormatId | undefined, last: FormatId | null): FormatId {
  if (last) return last;
  return first === 'heic' || first === 'avif' || first === 'webp' ? 'jpg' : 'webp';
}

/** Extension written for an output format: "jpg", "webp"… */
export const extensionOf = (format: FormatId) => getFormat(format).extensions[0] ?? format;

/**
 * Download names of the converted files, in list order: the rename pattern ({n} = position in
 * the list), then made unique (-1, -2…), so the links and the ZIP use the same names.
 */
export function downloadNames(
  items: readonly QueueItem[],
  pattern: string,
): ReadonlyMap<string, string> {
  const done: Array<{ id: string; name: string }> = [];
  items.forEach((item, index) => {
    if (item.conversion.status !== 'done') return;
    const name = renderName(pattern, {
      name: item.file.name,
      ext: extensionOf(item.conversion.format),
      n: index + 1,
    });
    done.push({ id: item.id, name });
  });
  const unique = uniqueNames(done.map((d) => d.name));
  return new Map(done.map((d, i) => [d.id, unique[i] ?? d.name]));
}

const PROBLEM_BY_CODE: Record<string, ConversionProblem> = {
  CORRUPT_FILE: 'corrupt',
  TOO_MANY_PIXELS: 'tooLarge',
  UNSUPPORTED_PAIR: 'unsupported',
  NEEDS_SERVER: 'cloud',
};

/** One controller per running file; aborting it kills that file's worker job. */
const running = new Map<string, AbortController>();

/** Aborts the running conversions (all, or the given ids) without touching their status. */
function abortRunning(ids?: readonly string[]) {
  for (const [id, controller] of running) {
    if (!ids || ids.includes(id)) {
      controller.abort();
      running.delete(id);
    }
  }
}

const stored = parseStoredSettings(readStorage(SETTINGS_KEY));

export const useQueue = create<QueueState>()((set, get) => {
  const update = (id: string, conversion: Conversion) =>
    set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, conversion } : i)) }));

  /**
   * Results made with the old target or settings no longer match what the user asked for:
   * finished and failed files go back to "idle" (auto-convert picks them up again), running
   * ones restart. Cancelled files stay cancelled.
   */
  const invalidate = () => {
    abortRunning();
    for (const item of get().items) revoke(outputUrl(item));
    const wasConverting = get().converting;
    set((s) => ({
      items: s.items.map((i) => {
        switch (i.conversion.status) {
          case 'done':
          case 'error':
            return { ...i, conversion: { status: 'idle' } };
          case 'converting':
            return { ...i, conversion: { status: 'queued' } };
          default:
            return i;
        }
      }),
    }));
    // Restart the files that were running, with the new target/settings.
    if (wasConverting) void run();
  };

  const convertOne = async (item: QueueItem, engineModule: typeof Engine) => {
    const to = targetFor(get());
    const options = optionsFor(to, get().settings[to]);
    const plan = planConversion(item.format, to, options);
    if (plan.kind !== 'local') {
      const problem = plan.kind === 'impossible' ? 'unsupported' : plan.kind;
      update(item.id, { status: 'error', problem });
      return;
    }
    const controller = new AbortController();
    running.set(item.id, controller);
    update(item.id, { status: 'converting' });
    try {
      const result = await engineModule.convertLocally(
        item.file,
        item.format,
        to,
        plan.engine,
        options,
        controller.signal,
      );
      // Cancelled, removed, or restarted with new settings meanwhile: drop this result.
      if (controller.signal.aborted) return;
      const blob = new Blob([result.output], { type: result.mime });
      set((s) => ({
        items: s.items.map((i) =>
          i.id === item.id
            ? {
                ...i,
                downloaded: false,
                conversion: {
                  status: 'done',
                  blob,
                  url: URL.createObjectURL(blob),
                  size: blob.size,
                  format: to,
                  ...(result.pages && result.pages > 1 ? { pages: result.pages } : {}),
                  ...(result.frames && result.frames > 1 ? { frames: result.frames } : {}),
                },
              }
            : i,
        ),
      }));
    } catch (error) {
      if (controller.signal.aborted) return;
      const code = error instanceof Error && 'code' in error ? String(error.code) : '';
      update(item.id, { status: 'error', problem: PROBLEM_BY_CODE[code] ?? 'internal' });
    } finally {
      if (running.get(item.id) === controller) running.delete(item.id);
    }
  };

  let runner: Promise<void> | null = null;

  /**
   * Converts the queued files, a few at a time (one lane per worker, plus one reading the next
   * file), so 500 files are never all read into memory at once. Files queued while it runs
   * (new drops, retries) are picked up by the same run.
   */
  const run = () => {
    runner ??= (async () => {
      set({ converting: true });
      // The engine (workers, codecs) is only downloaded once the user converts something.
      const [engineModule, { poolSize }] = await Promise.all([
        import('./engine/convert.ts'),
        import('./engine/pool.ts'),
      ]);
      // Which inputs this browser reads by itself (HEIC on Safari), before planning any file.
      await engineModule.probeBrowserDecoders();
      const claimed = new Set<string>();
      const next = () =>
        get().items.find((i) => i.conversion.status === 'queued' && !claimed.has(i.id));
      const lane = async () => {
        for (let item = next(); item; item = next()) {
          claimed.add(item.id);
          await convertOne(item, engineModule);
          claimed.delete(item.id);
        }
      };
      do {
        await Promise.all(Array.from({ length: poolSize() + 1 }, lane));
      } while (next());
      runner = null;
      set({ converting: false });
    })();
    return runner;
  };

  /** Queues the files matching `pick` and makes sure the runner is going. */
  const enqueue = (pick: (item: QueueItem) => boolean) => {
    const ids = get()
      .items.filter(pick)
      .map((i) => i.id);
    if (ids.length === 0) return;
    set((s) => ({
      items: s.items.map((i) =>
        ids.includes(i.id) ? { ...i, conversion: { status: 'queued' } } : i,
      ),
    }));
    void run();
  };

  const stopped = (status: Conversion['status']) => status === 'queued' || status === 'converting';

  return {
    items: [],
    rejected: [],
    target: null,
    settings: stored.settings,
    autoConvert: stored.autoConvert,
    rename: stored.rename,
    converting: false,

    setTarget: (format) => {
      // Compare first: the smart default reads the stored last target.
      const changed = format !== targetFor(get());
      writeStorage(LAST_TARGET_KEY, format);
      set({ target: format });
      if (changed) invalidate();
    },

    setOption: (format, key, value) => {
      const def = visibleOptions(format).find((d) => d.key === key);
      const clean = def ? sanitizeValue(def, value) : undefined;
      if (clean === undefined || get().settings[format]?.[key] === clean) return;
      set((s) => ({
        settings: { ...s.settings, [format]: { ...s.settings[format], [key]: clean } },
      }));
      saveSettings(get());
      if (format === targetFor(get())) invalidate();
    },

    resetOptions: (format) => {
      if (!get().settings[format]) return;
      set((s) => ({
        settings: Object.fromEntries(
          Object.entries(s.settings).filter(([id]) => id !== format),
        ) as Settings,
      }));
      saveSettings(get());
      if (format === targetFor(get())) invalidate();
    },

    setAutoConvert: (on) => {
      set({ autoConvert: on });
      saveSettings(get());
    },

    setRename: (pattern) => {
      const rename = cleanPattern(pattern);
      if (rename === get().rename) return;
      set({ rename });
      saveSettings(get());
    },

    markDownloaded: (ids) =>
      set((s) => ({
        items: s.items.map((i) => (ids.includes(i.id) ? { ...i, downloaded: true } : i)),
      })),

    convertAll: () => enqueue((i) => ['idle', 'error', 'cancelled'].includes(i.conversion.status)),

    convertNew: () => enqueue((i) => i.conversion.status === 'idle'),

    retry: (id) => enqueue((i) => i.id === id && !stopped(i.conversion.status)),

    cancel: () => {
      abortRunning();
      set((s) => ({
        items: s.items.map((i) =>
          stopped(i.conversion.status) ? { ...i, conversion: { status: 'cancelled' } } : i,
        ),
      }));
    },

    cancelOne: (id) => {
      abortRunning([id]);
      set((s) => ({
        items: s.items.map((i) =>
          i.id === id && stopped(i.conversion.status)
            ? { ...i, conversion: { status: 'cancelled' } }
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
          downloaded: false,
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
      abortRunning([id]);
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
  };
});

/** The target in effect: the user's pick, else the smart default. */
export function targetFor(state: Pick<QueueState, 'items' | 'target'>): FormatId {
  return state.target ?? defaultTarget(state.items[0]?.format, readLastTarget());
}

/**
 * Leaving the page would lose work (spec §5.2): files still converting, or converted files that
 * were never downloaded.
 */
export function hasUnsavedWork(items: readonly QueueItem[]): boolean {
  return items.some(
    (i) =>
      i.conversion.status === 'queued' ||
      i.conversion.status === 'converting' ||
      (i.conversion.status === 'done' && !i.downloaded),
  );
}
