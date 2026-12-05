import { DEFAULT_RENAME_PATTERN } from '@imgalchemy/formats';

/**
 * Output file names (spec §8.3 "rename", §5.2 duplicates). Pure functions, shared by the
 * per-file download links and the ZIP, so both always agree.
 *
 * Pattern tokens: {name} = original name without its extension, {ext} = output extension,
 * {n} = position of the file in the list (1, 2, 3…).
 */

export { DEFAULT_RENAME_PATTERN };

export const MAX_PATTERN_LENGTH = 100;
/** Most file systems stop at 255 bytes; stay well under it, extension included. */
const MAX_NAME_LENGTH = 180;

/** Characters that are invalid or risky in file names on Windows, macOS or Linux. */
// eslint-disable-next-line no-control-regex
const UNSAFE = /[\u0000-\u001f\u007f<>:"/\\|?*]/g;

/** Names Windows refuses whatever the extension (CON.webp, nul.png…). */
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

/** Name without its last extension: "IMG_0001.HEIC" → "IMG_0001", ".hidden" → ".hidden". */
export function baseName(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

/** The pattern as stored: trimmed, bounded, and the default when empty. */
export function cleanPattern(pattern: unknown): string {
  if (typeof pattern !== 'string') return DEFAULT_RENAME_PATTERN;
  const trimmed = pattern.trim().slice(0, MAX_PATTERN_LENGTH);
  return trimmed === '' ? DEFAULT_RENAME_PATTERN : trimmed;
}

/**
 * The output name of one file. Unsafe characters become "-", and the result always ends with
 * the output extension, even if the pattern forgot {ext}.
 */
export function renderName(
  pattern: string,
  { name, ext, n }: { name: string; ext: string; n: number },
): string {
  const rendered = cleanPattern(pattern)
    .replaceAll('{name}', baseName(name))
    .replaceAll('{ext}', ext)
    .replaceAll('{n}', String(n));
  let base = baseName(rendered.endsWith(`.${ext}`) ? rendered : `${rendered}.${ext}`)
    .replace(UNSAFE, '-')
    // No leading/trailing dots or spaces (hidden files, Windows trims them).
    .replace(/^[.\s]+|[.\s]+$/g, '');
  if (base === '' || RESERVED.test(base)) base = `${base || 'image'}-${n}`;
  return `${base.slice(0, MAX_NAME_LENGTH - ext.length - 1)}.${ext}`;
}

/**
 * Makes names unique, case-insensitively (macOS and Windows file systems ignore case):
 * "photo.webp", "photo.webp", "Photo.webp" → "photo.webp", "photo-1.webp", "Photo-2.webp".
 */
export function uniqueNames(names: readonly string[]): string[] {
  const taken = new Set<string>();
  return names.map((name) => {
    const dot = name.lastIndexOf('.');
    const base = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : '';
    let candidate = name;
    for (let i = 1; taken.has(candidate.toLowerCase()); i++) candidate = `${base}-${i}${ext}`;
    taken.add(candidate.toLowerCase());
    return candidate;
  });
}

/** Size change in percent, negative when the file got smaller: 1000 → 400 bytes = -60. */
export function sizeChange(before: number, after: number): number {
  if (before <= 0) return 0;
  return Math.round(((after - before) / before) * 100);
}

/** ZIP name with the local date, e.g. "imgalchemy-2026-11-30.zip"; `ext` "pdf" for a merged PDF. */
export function zipName(date = new Date(), ext: 'zip' | 'pdf' = 'zip'): string {
  const pad = (v: number) => String(v).padStart(2, '0');
  return `imgalchemy-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.${ext}`;
}
