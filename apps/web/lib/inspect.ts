import { DETECT_BYTES, type FormatId, detect, formatFromExtension } from '@imgalchemy/formats';

/**
 * Formats a browser may show in an <img> (SVG in <img> never runs scripts). HEIC and TIFF only
 * show in Safari; elsewhere the <img> fails and the card falls back to the format chip.
 */
const DISPLAYABLE: ReadonlySet<FormatId> = new Set([
  'jpg',
  'png',
  'webp',
  'gif',
  'avif',
  'bmp',
  'svg',
  'ico',
  'heic',
  'tiff',
]);

/** Above this size, local conversion still works but may be slow on small devices (section 10). */
export const LARGE_FILE_BYTES = 200 * 1024 * 1024;

export type Inspection =
  | {
      ok: true;
      format: FormatId;
      /** Format the extension claims, when it differs from the real one ("Detected as PNG"). */
      claimed: FormatId | null;
      displayable: boolean;
      large: boolean;
    }
  | { ok: false; reason: 'unsupported' | 'empty' | 'unreadable' };

/** Reads the first bytes of a file and finds its real format (never trusts the extension). */
export async function inspectFile(file: Blob & { name: string }): Promise<Inspection> {
  if (file.size === 0) return { ok: false, reason: 'empty' };
  let head: Uint8Array;
  try {
    head = new Uint8Array(await file.slice(0, DETECT_BYTES).arrayBuffer());
  } catch {
    return { ok: false, reason: 'unreadable' };
  }
  const format = detect(head, file.name);
  if (!format) return { ok: false, reason: 'unsupported' };
  const fromName = formatFromExtension(file.name);
  return {
    ok: true,
    format,
    claimed: fromName && fromName !== format ? fromName : null,
    displayable: DISPLAYABLE.has(format),
    large: file.size > LARGE_FILE_BYTES,
  };
}
