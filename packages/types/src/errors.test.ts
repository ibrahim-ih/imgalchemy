import { describe, expect, it } from 'vitest';

import { apiError, isErrorCode } from './errors.ts';

describe('apiError', () => {
  it('builds the shared error body', () => {
    expect(apiError('FILE_TOO_LARGE', 'File exceeds 50 MB limit.', { limit: 52428800 })).toEqual({
      error: {
        code: 'FILE_TOO_LARGE',
        message: 'File exceeds 50 MB limit.',
        details: { limit: 52428800 },
      },
    });
  });

  it('omits details when not given', () => {
    expect(apiError('INTERNAL', 'Boom')).toEqual({ error: { code: 'INTERNAL', message: 'Boom' } });
  });
});

describe('isErrorCode', () => {
  it('accepts known codes only', () => {
    expect(isErrorCode('RATE_LIMITED')).toBe(true);
    expect(isErrorCode('NOPE')).toBe(false);
    expect(isErrorCode(42)).toBe(false);
  });
});
