/**
 * "Download all" (spec §5.1.7, §7.1): a ZIP built in the browser with client-zip, which only
 * stores the files (images are already compressed) and is downloaded on first use only.
 */
export interface ZipEntry {
  name: string;
  blob: Blob;
}

export async function makeZipBlob(entries: readonly ZipEntry[], date = new Date()): Promise<Blob> {
  const { downloadZip } = await import('client-zip');
  const response = downloadZip(
    entries.map(({ name, blob }) => ({ name, input: blob, lastModified: date })),
  );
  return new Blob([await response.arrayBuffer()], { type: 'application/zip' });
}

/** Saves a blob under a file name, the way a download link would. */
export function saveBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  // Safari starts the download asynchronously: keep the URL alive for a moment.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
