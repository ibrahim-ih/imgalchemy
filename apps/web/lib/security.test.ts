import { describe, expect, it } from 'vitest';

import { contentSecurityPolicy, originOf, securityHeaders } from './security.ts';

const directive = (csp: string, name: string) =>
  csp
    .split('; ')
    .find((d) => d.startsWith(`${name} `))
    ?.slice(name.length + 1)
    .split(' ');

describe('security headers (spec §11)', () => {
  const production = {
    env: 'production',
    dev: false,
    connect: ['https://api.example.com'],
  } as const;

  it('locks scripts to our origin, with WebAssembly but no eval in production', () => {
    const csp = contentSecurityPolicy(production);
    expect(directive(csp, 'script-src')).toEqual([
      "'self'",
      "'unsafe-inline'",
      "'wasm-unsafe-eval'",
    ]);
    expect(directive(csp, 'object-src')).toEqual(["'none'"]);
    expect(directive(csp, 'base-uri')).toEqual(["'none'"]);
    expect(directive(csp, 'frame-ancestors')).toEqual(["'none'"]);
    expect(directive(csp, 'connect-src')).toContain('https://api.example.com');
    expect(csp).toContain('upgrade-insecure-requests');
  });

  it('allows eval only for the development server, and never upgrades localhost', () => {
    const csp = contentSecurityPolicy({ env: 'development', dev: true, connect: [] });
    expect(directive(csp, 'script-src')).toContain("'unsafe-eval'");
    expect(csp).not.toContain('upgrade-insecure-requests');
  });

  it('sends HSTS only on the HTTPS deploys', () => {
    const keys = (env: 'development' | 'staging' | 'production') =>
      securityHeaders({ env, dev: false, connect: [] }).map((h) => h.key);
    expect(keys('production')).toContain('Strict-Transport-Security');
    expect(keys('staging')).toContain('Strict-Transport-Security');
    expect(keys('development')).not.toContain('Strict-Transport-Security');
    expect(keys('production')).toEqual(
      expect.arrayContaining([
        'Content-Security-Policy',
        'X-Content-Type-Options',
        'Referrer-Policy',
        'X-Frame-Options',
        'Permissions-Policy',
      ]),
    );
  });

  it('reads origins from URLs', () => {
    expect(originOf('https://api.example.com/v1')).toBe('https://api.example.com');
    expect(originOf('')).toBeNull();
    expect(originOf('not a url')).toBeNull();
  });
});
