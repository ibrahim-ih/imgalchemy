import pkg from '../../../package.json' with { type: 'json' };

/** Single product version, taken from the root package.json (spec §17.5). */
export const VERSION: string = pkg.version;
