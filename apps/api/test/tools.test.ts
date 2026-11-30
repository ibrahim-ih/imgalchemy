import { writeFile } from 'node:fs/promises';

import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';

import { magickEncodeArgs, parseFrames, parseRawSize, pickFrame } from '../src/lib/external.ts';
import { type RunTool, hasTool, runTool, toolError } from '../src/lib/tools.ts';
import { convert, resultOf, testApp, waitForJob } from './helpers.ts';

describe('ImageMagick helpers', () => {
  it('reads the frame list and picks the right frame', () => {
    const frames = parseFrames('0 16 16\n1 256 256\n2 32 32\nnoise\n');
    expect(frames).toEqual([
      { index: 0, width: 16, height: 16 },
      { index: 1, width: 256, height: 256 },
      { index: 2, width: 32, height: 32 },
    ]);
    // ICO: the largest size; PSD and the rest: the first (flattened composite).
    expect(pickFrame('ico', frames).index).toBe(1);
    expect(pickFrame('psd', frames).index).toBe(0);
    expect(() => pickFrame('tga', [])).toThrow(/no image/);
  });

  it('always names the coder and never lets options reach the command line raw', () => {
    expect(magickEncodeArgs('bmp', '/in.png', '/out.bmp', { background: '#123456' })).toEqual([
      'png:/in.png',
      '-background',
      '#123456',
      '-flatten',
      'bmp3:/out.bmp',
    ]);
    expect(magickEncodeArgs('ico', '/in.png', '/out.ico', { sizes: '16,32' })).toEqual([
      'png:/in.png',
      '-define',
      'icon:auto-resize=16,32',
      'ico:/out.ico',
    ]);
    expect(magickEncodeArgs('tga', '/in.png', '/out.tga', {})).toEqual([
      'png:/in.png',
      'tga:/out.tga',
    ]);
    expect(() => magickEncodeArgs('ico', 'a', 'b', { sizes: '16;rm -rf /' })).toThrow();
    expect(
      magickEncodeArgs('gif', '/in.png', '/out.gif', { colors: 16, dithering: false }),
    ).toEqual(['png:/in.png', '-dither', 'None', '-colors', '16', 'gif:/out.gif']);
    expect(magickEncodeArgs('png', '/in.png', '/out.png', {}).at(-1)).toBe('png8:/out.png');
    expect(() => magickEncodeArgs('webp', 'a', 'b', {})).toThrow();
  });

  it('reads the RAW sensor size from raw-identify', () => {
    expect(parseRawSize('Camera: X\nImage size:  6024 x 4020\nOutput size: 6024 x 4020')).toEqual({
      width: 6024,
      height: 4020,
    });
    expect(parseRawSize('Cannot decode file')).toBeNull();
  });
});

describe('tool runner', () => {
  it('runs a real program without a shell and returns its output', async () => {
    expect(await runTool('node', ['-e', 'process.stdout.write("ok $HOME")'], 5000)).toBe(
      'ok $HOME',
    );
    expect(await hasTool(runTool, 'node', ['--version'])).toBe(true);
    expect(await hasTool(runTool, 'surely-not-installed-tool', [])).toBe(false);
  });

  it('kills programs that run too long and reports a timeout', async () => {
    const error = await runTool('node', ['-e', 'setTimeout(() => {}, 10000)'], 200).catch((e) => e);
    expect(toolError(error).code).toBe('TIMEOUT');
  });

  it('maps failures to API errors', () => {
    expect(toolError(Object.assign(new Error('x'), { code: 'ENOENT' })).code).toBe('INTERNAL');
    expect(toolError(Object.assign(new Error('x'), { code: 1 })).code).toBe('CORRUPT_FILE');
  });
});

/**
 * Fake ImageMagick and LibRaw: they answer like the real tools and write real images with
 * sharp, so the API flow (checks, scratch files, cleanup) runs end to end without them.
 * The real tools are exercised by the Docker smoke tests in CI.
 */
const calls: string[][] = [];
const fakeTools: RunTool = async (file, args) => {
  calls.push([file, ...args]);
  const out = (prefixed: string) => prefixed.replace(/^[a-z0-9]+:/, '');
  const gradient = () =>
    sharp({ create: { width: 64, height: 48, channels: 3, background: '#3366cc' } });
  if (file === 'magick' && args[0] === '-version') return 'Version: ImageMagick 7.1.2';
  if (file === 'magick' && args[0] === 'identify') return '0 64 48\n';
  if (file === 'magick') {
    const target = String(args.at(-1));
    if (target.startsWith('png32:')) await gradient().png().toFile(out(target));
    else await writeFile(out(target), Buffer.from(target.startsWith('bmp3:') ? 'BMfake' : 'fake'));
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

describe('formats through native tools (fake tools)', () => {
  let app: FastifyInstance;
  beforeAll(async () => {
    ({ app } = await testApp(
      { RATE_LIMIT_PER_MINUTE: '1000', FREE_DAILY_QUOTA: '1000' },
      undefined,
      {
        run: fakeTools,
        which: async () => true,
      },
    ));
  });
  afterAll(async () => {
    await app.close();
  });

  const download = async (to: string, file: { name: string; type: string; data: Buffer }) => {
    const res = await convert(app, to, file);
    expect(res.statusCode, res.body).toBe(202);
    const job = await waitForJob(app, res.json<{ jobId: string }>().jobId);
    expect(job.status, JSON.stringify(job.error)).toBe('done');
    return (await app.inject({ method: 'GET', url: resultOf(job).url })).rawPayload;
  };

  it('lists the tool formats as readable/writable', async () => {
    const { formats } = (await app.inject({ method: 'GET', url: '/v1/formats' })).json<{
      formats: Array<{ id: string; read: boolean; write: boolean }>;
    }>();
    const of = (id: string) => formats.find((f) => f.id === id);
    expect(of('psd')).toMatchObject({ read: true, write: false });
    expect(of('raw')).toMatchObject({ read: true });
    expect(of('ico')).toMatchObject({ read: true, write: true });
    expect(of('heic')).toMatchObject({ write: false });
  });

  it('converts PSD to PNG through ImageMagick, naming the coder', async () => {
    calls.length = 0;
    const psd = Buffer.concat([Buffer.from('8BPS\0\x01'), Buffer.alloc(32)]);
    const out = await download('png', { name: 'layers.psd', type: 'image/x-photoshop', data: psd });
    expect((await sharp(out).metadata()).format).toBe('png');
    const decode = calls.find((c) => c[0] === 'magick' && c[1]?.startsWith('psd:'));
    expect(decode?.[1]).toMatch(/^psd:.*\/input\[0\]$/);
    expect(decode?.[2]).toMatch(/^png32:.*\/decoded\.png$/);
  });

  it('converts camera RAW (DNG, detected by extension) to JPEG through LibRaw', async () => {
    calls.length = 0;
    const tiffHeader = Buffer.concat([Buffer.from([0x49, 0x49, 0x2a, 0]), Buffer.alloc(32)]);
    const out = await download('jpg', {
      name: 'IMG_0001.DNG',
      type: 'image/x-adobe-dng',
      data: tiffHeader,
    });
    expect((await sharp(out).metadata()).format).toBe('jpeg');
    expect(calls.map((c) => c[0])).toEqual(['raw-identify', 'dcraw_emu']);
    expect(calls[1]).toEqual(expect.arrayContaining(['-w', '-6', '-T', '-Z']));
  });

  it('writes BMP/ICO through ImageMagick from a PNG made by sharp', async () => {
    const png = await sharp({ create: { width: 8, height: 8, channels: 4, background: '#fff0' } })
      .png()
      .toBuffer();
    const out = await download('bmp', { name: 'a.png', type: 'image/png', data: png });
    expect(out.toString('latin1', 0, 2)).toBe('BM');
  });

  it('refuses HEIC as an output, even with every tool', async () => {
    const png = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#000' } })
      .png()
      .toBuffer();
    const res = await convert(app, 'heic', { name: 'a.png', type: 'image/png', data: png });
    expect(res.statusCode).toBe(422);
    expect(res.json()).toMatchObject({ error: { code: 'UNSUPPORTED_OUTPUT' } });
  });
});
