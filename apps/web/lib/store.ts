import type { FormatId } from '@imgalchemy/formats';
import { create } from 'zustand';

import { inspectFile } from './inspect.ts';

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
}

export interface RejectedFile {
  id: string;
  name: string;
  reason: 'unsupported' | 'empty' | 'unreadable';
}

interface QueueState {
  items: QueueItem[];
  rejected: RejectedFile[];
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

export const useQueue = create<QueueState>()((set, get) => ({
  items: [],
  rejected: [],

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
    revoke(get().items.find((i) => i.id === id)?.previewUrl ?? null);
    set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
  },

  clear: () => {
    for (const item of get().items) revoke(item.previewUrl);
    set({ items: [], rejected: [] });
  },

  dismissRejected: () => set({ rejected: [] }),
}));
