import { type ConvertOptions, type FormatId, route } from '@imgalchemy/formats';

import {
  BROWSER_ONLY_INPUTS,
  LOCAL_DECODABLE,
  LOCAL_ENCODABLE,
  browserDecoders,
} from './capabilities.ts';
import type { LocalEngine } from './types.ts';

export type Plan =
  | { kind: 'local'; engine: LocalEngine }
  /** Needs our server (cloud path, roadmap step 11). */
  | { kind: 'cloud' }
  /** Local in the registry, but the codec isn't shipped yet (JPEG XL, GIF output…). */
  | { kind: 'pending' }
  | { kind: 'impossible' };

/** Registry routing (`route()`) + what this build of the local engine can actually do. */
export function planConversion(from: FormatId, to: FormatId, options: ConvertOptions): Plan {
  const engine = route(from, to, options);
  if (engine === null) return { kind: 'impossible' };
  if (engine === 'server') return { kind: 'cloud' };
  if (!LOCAL_ENCODABLE.has(to)) return { kind: 'pending' };
  if (BROWSER_ONLY_INPUTS.has(from)) {
    // No decoder in this browser: our server will do it (HEIC: spec decision #5).
    return browserDecoders.has(from) ? { kind: 'local', engine } : { kind: 'cloud' };
  }
  if (!LOCAL_DECODABLE.has(from)) return { kind: 'pending' };
  return { kind: 'local', engine };
}
