/// <reference lib="webworker" />
import { getFormat } from '@imgalchemy/formats';
import { expose, transfer } from 'comlink';

import { EngineError, type WorkerResponse, type ConvertRequest } from '../types.ts';
import { decode, decodeBitmap, encode, mimeOf } from './codecs.ts';

/**
 * Web Worker entry: file bytes → pixels → encoded bytes, off the main thread.
 * Pipeline: decode → (background for JPG/BMP) → encode. Resize/rotate/flip come in Phase 2.
 *
 * Errors come back as values: Comlink only keeps an Error's message, and the UI needs the code.
 */
const api = {
  async convert(request: ConvertRequest): Promise<WorkerResponse> {
    try {
      const { input, from, to, engine, options, bitmap } = request;
      const { pixels, pages, frames } = bitmap
        ? { pixels: decodeBitmap(bitmap), pages: undefined, frames: undefined }
        : await decode(input, from, getFormat(from).mime[0] ?? '');
      const { width, height } = pixels;
      const output = await encode(pixels, to, engine, options);
      return transfer(
        { ok: true, result: { output, mime: mimeOf(to), width, height, pages, frames } },
        [output],
      );
    } catch (error) {
      if (error instanceof EngineError)
        return { ok: false, code: error.code, message: error.message };
      return {
        ok: false,
        code: 'INTERNAL',
        message: error instanceof Error ? error.message : String(error),
      };
    }
  },
};

export type WorkerApi = typeof api;

expose(api);
