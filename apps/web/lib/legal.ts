/**
 * Facts the legal pages are built from (spec §11): who publishes the site, how to reach us, who
 * hosts it and which services process data for us. One place to update; the pages and their
 * translations read it.
 *
 * Values marked PENDING are not decided yet (publisher details, and the hosts: open decision §23
 * #3). The pages show them as "to be completed"; `pendingFields()` lists them, and filling them in
 * is part of the launch checklist (step 16).
 */
export const PENDING = 'PENDING';

export interface Processor {
  name: string;
  /** What it does for us, as a key of `legal.roles` in the messages. */
  role: 'webHost' | 'apiHost' | 'cdn' | 'analytics' | 'errors';
  country: string;
  url: string;
}

export const LEGAL = {
  publisher: {
    name: PENDING,
    /** e.g. "Entrepreneur individuel (micro-entreprise), SIRET …" or "Particulier". */
    status: PENDING,
    address: PENDING,
    director: PENDING,
  },
  /** Privacy requests, legal notices and vulnerability reports (SECURITY.md links to GitHub). */
  email: PENDING,
  /** Mentions légales: the host of the site, with its address and phone number. */
  host: {
    name: PENDING,
    address: PENDING,
    phone: PENDING,
  },
  processors: [
    { name: PENDING, role: 'webHost', country: PENDING, url: '' },
    { name: PENDING, role: 'apiHost', country: PENDING, url: '' },
    {
      name: 'Cloudflare, Inc.',
      role: 'cdn',
      country: 'USA / EU',
      url: 'https://www.cloudflare.com/privacypolicy/',
    },
  ] satisfies Processor[],
  /** Cloud files: inputs deleted right after conversion, outputs after this delay. */
  fileTtlMinutes: 60,
  maxFileMb: 50,
  freeDailyConversions: 20,
  /** Last change to the legal pages, ISO date. */
  updated: '2026-12-02',
} as const;

/** Paths of the values still PENDING ("publisher.name", "host.phone"…), for the production guard. */
export function pendingFields(value: unknown = LEGAL, path = ''): string[] {
  if (value === PENDING) return [path];
  if (Array.isArray(value)) return value.flatMap((v, i) => pendingFields(v, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => pendingFields(v, path ? `${path}.${k}` : k));
  }
  return [];
}
