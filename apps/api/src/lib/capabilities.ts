import { type FormatId } from '@imgalchemy/formats';
import sharp from 'sharp';

/**
 * What this server's sharp/libvips build can really read and write. The prebuilt sharp binaries
 * have AVIF but no HEVC (HEIC) and no JPEG XL; the Docker image (roadmap step 10) uses a global
 * libvips with libheif + libjxl, and these checks pick that up without code changes.
 */
export interface Capabilities {
  decode: ReadonlySet<FormatId>;
  encode: ReadonlySet<FormatId>;
}

/** Same 64×48 HEIC as the web app's sample (apps/web/lib/engine/heic-sample.ts). */
const HEIC_SAMPLE = Buffer.from(
  'AAAAJGZ0eXBoZWljAAAAAG1pZjFNaVBybWlhZk1pSEJoZWljAAABhm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAHBpY3QAAAAAAAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAAADnBpdG0AAAAAAAEAAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABodmMxAAAAAOZpcHJwAAAAxWlwY28AAAATY29scm5jbHgAAgACAAaAAAAADGNsbGkAywBAAAAAFGlzcGUAAAAAAAAAQAAAADAAAAAJaXJvdAAAAAAQcGl4aQAAAAADCAgIAAAAcWh2Y0MBA3AAAACwAAAAAAAe8AD8/fj4AAALA6AAAQAXQAEMAf//A3AAAAMAsAAAAwAAAwAecCShAAEAI0IBAQNwAAADALAAAAMAAAMAHqAUIEHBjE4h7kWVTcCAgYAgogABAAlEAcBhcshAUyQAAAAZaXBtYQAAAAAAAAABAAEGgQIDBYaEAAAAHmlsb2MAAAAARAAAAQABAAAAAQAAAboAAAC0AAAAAW1kYXQAAAAAAAAAxAAAALAoAa+j2IBGfgsqXiqnMcdTdgwD8FzIKwRUHn46hU52bgaKTKMyOrbdddHBcNu2SwClqlFduhzT+fzkGvrjOo9nrV+rpGcnWEUliThdm6+U7y+v76v/+8L//4UIQUC/0EUvB/Pf79RfDeHvdqqDrOCiTIgt3JF094A14uvp+iNCjpPC7ga+3o7zvaK01Yt2RzHwDyvd+bGe0ppg3RpgsoQmkupbscWAV6JSY/9oHHn/wA==',
  'base64',
);

const reads = (input: Buffer) =>
  sharp(input)
    .raw()
    .toBuffer()
    .then(
      () => true,
      () => false,
    );

/** sharp formats behind our ids. */
const SHARP_FORMAT: Partial<Record<FormatId, keyof typeof sharp.format>> = {
  jpg: 'jpeg',
  png: 'png',
  webp: 'webp',
  gif: 'gif',
  tiff: 'tiff',
  avif: 'heif',
  jxl: 'jxl',
};

export async function detectCapabilities(): Promise<Capabilities> {
  const decode = new Set<FormatId>();
  const encode = new Set<FormatId>();
  for (const [id, name] of Object.entries(SHARP_FORMAT) as Array<
    [FormatId, keyof typeof sharp.format]
  >) {
    const format = sharp.format[name];
    if (format?.input.buffer) decode.add(id);
    if (format?.output.buffer) encode.add(id);
  }
  // "heif" support can mean AV1 only: check that AVIF really round-trips.
  if (decode.has('avif') || encode.has('avif')) {
    const avif = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#fff' } })
      .avif()
      .toBuffer()
      .catch(() => null);
    if (!avif) encode.delete('avif');
    if (!avif || !(await reads(avif))) decode.delete('avif');
  }
  if (await reads(HEIC_SAMPLE)) decode.add('heic');
  // Not decoded here on purpose: SVG needs sanitizing first (spec §11); BMP, ICO, TGA, PSD, RAW
  // and PDF need ImageMagick, libraw and poppler (roadmap step 10). HEIC output waits for the
  // HEVC legal check (open decision #5).
  return { decode, encode };
}
