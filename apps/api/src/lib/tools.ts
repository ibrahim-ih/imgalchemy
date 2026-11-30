import { execFile } from 'node:child_process';

import { ApiError } from './errors.ts';

/**
 * Runs a native tool (ImageMagick, LibRaw…) the safe way (spec §7.3, §11): `execFile` with an
 * argument array (never a shell), a timeout that kills the process, a capped output and a
 * minimal environment. Returns stdout.
 */
export type RunTool = (file: string, args: readonly string[], timeoutMs: number) => Promise<string>;

export const runTool: RunTool = (file, args, timeoutMs) =>
  new Promise((resolve, reject) => {
    execFile(
      file,
      args,
      {
        timeout: timeoutMs,
        killSignal: 'SIGKILL',
        maxBuffer: 1024 * 1024,
        windowsHide: true,
        env: { PATH: process.env.PATH ?? '/usr/local/bin:/usr/bin:/bin', LC_ALL: 'C' },
      },
      (error, stdout, stderr) => {
        if (error) reject(Object.assign(error, { stderr: String(stderr) }));
        else resolve(String(stdout));
      },
    );
  });

/** True when the tool answers (used once at startup to know what this server can do). */
export async function hasTool(
  run: RunTool,
  file: string,
  args: readonly string[],
): Promise<boolean> {
  try {
    await run(file, args, 5000);
    return true;
  } catch {
    return false;
  }
}

/** Maps a failed tool run to what the user sees: timeout or unreadable file. */
export function toolError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  const e = error as { killed?: boolean; signal?: string | null; code?: unknown };
  if (e?.killed || e?.signal === 'SIGKILL') {
    return new ApiError('TIMEOUT', 'The conversion took too long.');
  }
  if (e?.code === 'ENOENT')
    return new ApiError('INTERNAL', 'A converter is missing on this server.');
  return new ApiError('CORRUPT_FILE', 'The file could not be decoded.');
}
