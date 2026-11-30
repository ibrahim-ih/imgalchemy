import type { ConvertOptions, FormatId } from '@imgalchemy/formats';

/** Engines that run on the device. */
export type LocalEngine = 'native' | 'wasm';

export interface ConvertRequest {
  /** Encoded input. Transferred to the worker (not copied). */
  input: ArrayBuffer;
  from: FormatId;
  to: FormatId;
  engine: LocalEngine;
  options: ConvertOptions;
  /** Pre-decoded image, for inputs only the main thread can decode (SVG). Transferred. */
  bitmap?: ImageBitmap;
}

export interface ConvertResult {
  output: ArrayBuffer;
  mime: string;
  width: number;
  height: number;
}

/** Error codes shared with the API (section 9), so the UI translates both the same way. */
export type EngineErrorCode = 'CORRUPT_FILE' | 'UNSUPPORTED_PAIR' | 'TOO_MANY_PIXELS' | 'INTERNAL';

export class EngineError extends Error {
  constructor(
    readonly code: EngineErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'EngineError';
  }
}

export type WorkerResponse =
  { ok: true; result: ConvertResult } | { ok: false; code: EngineErrorCode; message: string };
