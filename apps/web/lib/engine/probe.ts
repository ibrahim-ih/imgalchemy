import { browserDecoders } from './capabilities.ts';
import { HEIC_SAMPLE_BASE64 } from './heic-sample.ts';

async function decodes(base64: string, type: string): Promise<boolean> {
  try {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type }));
    const ok = bitmap.width > 0 && bitmap.height > 0;
    bitmap.close();
    return ok;
  } catch {
    return false;
  }
}

let probed: Promise<void> | null = null;

/**
 * Finds which "browser only" inputs this browser can decode (HEIC: Safari), once per page.
 * Runs with the engine, so the landing page never pays for it.
 */
export function probeBrowserDecoders(): Promise<void> {
  probed ??= (async () => {
    if (await decodes(HEIC_SAMPLE_BASE64, 'image/heic')) browserDecoders.add('heic');
  })();
  return probed;
}
