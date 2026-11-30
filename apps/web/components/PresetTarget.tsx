'use client';

import type { FormatId } from '@imgalchemy/formats';
import { useEffect } from 'react';

import { useQueue } from '@/lib/store.ts';

/**
 * Pair and hub pages: the converter starts on the page's output format (spec §3 rule 3, "pair
 * page: fixed"). It isn't saved as the visitor's last choice, and the home page goes back to it.
 */
export function PresetTarget({ format }: { format: FormatId }) {
  const presetTarget = useQueue((s) => s.presetTarget);
  useEffect(() => {
    presetTarget(format);
    return () => presetTarget(null);
  }, [format, presetTarget]);
  return null;
}
