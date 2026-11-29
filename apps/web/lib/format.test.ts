import { describe, expect, it } from 'vitest';

import { formatBytes, formatDimensions } from './format.ts';

describe('formatBytes', () => {
  it('uses the locale conventions', () => {
    expect(formatBytes(1_500_000, 'en')).toBe('1.5 MB');
    expect(formatBytes(1_500_000, 'fr')).toMatch(/^1,5\s?Mo$/);
    expect(formatBytes(532, 'en')).toBe('532 bytes');
    expect(formatBytes(1, 'en')).toBe('1 byte');
    expect(formatBytes(48_200, 'en')).toBe('48 kB');
    expect(formatBytes(2_400_000_000, 'de')).toMatch(/^2,4\sGB$/);
  });
});

describe('formatDimensions', () => {
  it('groups digits per locale', () => {
    expect(formatDimensions(4032, 3024, 'en')).toBe('4,032 × 3,024');
  });
});
