import { describe, expect, it } from 'vitest';

import { FORMAT_IDS, isFormatId } from './types.ts';

describe('FORMAT_IDS', () => {
  it('lists the 15 formats of the spec, without duplicates', () => {
    expect(FORMAT_IDS).toHaveLength(15);
    expect(new Set(FORMAT_IDS).size).toBe(FORMAT_IDS.length);
  });
});

describe('isFormatId', () => {
  it.each(['jpg', 'heic', 'raw', 'pdf'])('accepts %s', (id) => {
    expect(isFormatId(id)).toBe(true);
  });

  it.each(['jpeg', 'nef', '', null, 1])('rejects %s', (id) => {
    expect(isFormatId(id)).toBe(false);
  });
});
