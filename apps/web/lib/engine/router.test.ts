import { describe, expect, it } from 'vitest';

import { poolSize } from './pool.ts';
import { planConversion } from './router.ts';

describe('planConversion', () => {
  it('runs common pairs locally', () => {
    expect(planConversion('png', 'webp', {})).toEqual({ kind: 'local', engine: 'native' });
    expect(planConversion('jpg', 'avif', {})).toEqual({ kind: 'local', engine: 'wasm' });
    expect(planConversion('png', 'jpg', { progressive: true })).toEqual({
      kind: 'local',
      engine: 'wasm',
    });
  });

  it('flags codecs that are not shipped yet', () => {
    expect(planConversion('heic', 'jpg', {})).toEqual({ kind: 'pending' });
    expect(planConversion('png', 'gif', {})).toEqual({ kind: 'pending' });
  });

  it('sends server-only pairs to the cloud', () => {
    expect(planConversion('psd', 'png', {})).toEqual({ kind: 'cloud' });
  });
});

describe('poolSize', () => {
  it('leaves a core for the UI and caps at 4', () => {
    expect(poolSize(1)).toBe(1);
    expect(poolSize(2)).toBe(1);
    expect(poolSize(4)).toBe(3);
    expect(poolSize(16)).toBe(4);
  });
});
