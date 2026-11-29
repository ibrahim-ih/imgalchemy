import { type FormatId, getFormat } from '@imgalchemy/formats';
import type { CSSProperties } from 'react';

/** Colored format label from the registry. Never translated, never mirrored. */
export function FormatChip({ format, className = '' }: { format: FormatId; className?: string }) {
  const { label, color } = getFormat(format);
  return (
    <span
      className={`format-chip inline-block rounded-md px-2 py-0.5 font-mono text-xs font-semibold whitespace-nowrap ${className}`}
      style={{ '--chip': color } as CSSProperties}
    >
      {label}
    </span>
  );
}
