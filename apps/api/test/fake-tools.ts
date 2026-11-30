import { writeFile } from 'node:fs/promises';

import sharp from 'sharp';

import type { RunTool } from '../src/lib/tools.ts';

/**
 * Stand-ins for ImageMagick and LibRaw: they answer like the real tools and write real images
 * with sharp, so the API flow (checks, scratch files, cleanup, downloads) runs end to end on a
 * machine without them. The real tools are exercised by the Docker smoke tests in CI.
 */
export function createFakeTools(): { run: RunTool; calls: string[][] } {
  const calls: string[][] = [];
  const out = (prefixed: string) => prefixed.replace(/^[a-z0-9]+:/, '');
  const gradient = () =>
    sharp({ create: { width: 64, height: 48, channels: 3, background: '#3366cc' } });
  const run: RunTool = async (file, args) => {
    calls.push([file, ...args]);
    if (file === 'magick' && args[0] === '-version') return 'Version: ImageMagick 7.1.2';
    if (file === 'magick' && args[0] === 'identify') return '0 64 48\n';
    if (file === 'magick') {
      const target = String(args.at(-1));
      if (target.startsWith('png32:')) await gradient().png().toFile(out(target));
      else
        await writeFile(out(target), Buffer.from(target.startsWith('bmp3:') ? 'BMfake' : 'fake'));
      return '';
    }
    if (file === 'raw-identify') return 'Image size:  64 x 48\n';
    if (file === 'dcraw_emu') {
      await gradient()
        .tiff()
        .toFile(String(args[args.indexOf('-Z') + 1]));
      return '';
    }
    throw Object.assign(new Error('missing'), { code: 'ENOENT' });
  };
  return { run, calls };
}
