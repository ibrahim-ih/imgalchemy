import { beforeEach, describe, expect, it } from 'vitest';

import { defaultTarget, outputName, useQueue } from './store.ts';

const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d]);
const TIFF = Uint8Array.from([0x49, 0x49, 0x2a, 0, 8, 0, 0, 0]);

beforeEach(() => useQueue.getState().clear());

describe('queue store', () => {
  it('adds supported files and rejects the others', async () => {
    await useQueue
      .getState()
      .addFiles([
        new File([PNG], 'a.png'),
        new File([TIFF], 'scan.tif'),
        new File(['hello'], 'notes.txt'),
      ]);
    const { items, rejected } = useQueue.getState();
    expect(items.map((i) => [i.file.name, i.format, !!i.previewUrl])).toEqual([
      ['a.png', 'png', true],
      ['scan.tif', 'tiff', false],
    ]);
    expect(rejected).toEqual([
      expect.objectContaining({ name: 'notes.txt', reason: 'unsupported' }),
    ]);
  });

  it('keeps the order across several additions', async () => {
    await useQueue.getState().addFiles([new File([PNG], '1.png')]);
    await useQueue.getState().addFiles([new File([PNG], '2.png'), new File([PNG], '3.png')]);
    expect(useQueue.getState().items.map((i) => i.file.name)).toEqual(['1.png', '2.png', '3.png']);
  });

  it('sets dimensions, drops previews, removes and clears', async () => {
    await useQueue.getState().addFiles([new File([PNG], 'a.png'), new File([PNG], 'b.png')]);
    const [a, b] = useQueue.getState().items;
    if (!a || !b) throw new Error('items missing');

    useQueue.getState().setDimensions(a.id, 640, 480);
    expect(useQueue.getState().items[0]).toMatchObject({ width: 640, height: 480 });

    useQueue.getState().dropPreview(b.id);
    expect(useQueue.getState().items[1]?.previewUrl).toBeNull();

    useQueue.getState().remove(a.id);
    expect(useQueue.getState().items.map((i) => i.id)).toEqual([b.id]);

    useQueue.getState().clear();
    expect(useQueue.getState()).toMatchObject({ items: [], rejected: [] });
  });

  it('dismisses the rejected list', async () => {
    await useQueue.getState().addFiles([new File([], 'empty.png')]);
    expect(useQueue.getState().rejected).toHaveLength(1);
    useQueue.getState().dismissRejected();
    expect(useQueue.getState().rejected).toEqual([]);
  });
});

describe('conversion helpers', () => {
  it('picks JPG for HEIC/AVIF/WebP inputs and WebP otherwise, unless a format was used before', () => {
    expect(defaultTarget('heic', null)).toBe('jpg');
    expect(defaultTarget('webp', null)).toBe('jpg');
    expect(defaultTarget('png', null)).toBe('webp');
    expect(defaultTarget(undefined, null)).toBe('webp');
    expect(defaultTarget('heic', 'png')).toBe('png');
  });

  it('swaps the extension of the output name', () => {
    expect(outputName('IMG_0001.HEIC', 'jpg')).toBe('IMG_0001.jpg');
    expect(outputName('archive.tar.png', 'webp')).toBe('archive.tar.webp');
    expect(outputName('.hidden', 'png')).toBe('.hidden.png');
    expect(outputName('noext', 'avif')).toBe('noext.avif');
  });

  it('resets finished results when the target changes', async () => {
    await useQueue.getState().addFiles([new File([PNG], 'a.png')]);
    useQueue.setState((s) => ({
      items: s.items.map((i) => ({ ...i, conversion: { status: 'error', problem: 'internal' } })),
    }));
    useQueue.getState().setTarget('png');
    const state = useQueue.getState();
    expect(state.target).toBe('png');
    expect(state.items[0]?.conversion).toEqual({ status: 'idle' });
  });
});
