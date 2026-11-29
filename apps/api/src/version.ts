import pkg from '../../../package.json' with { type: 'json' };

/** Single product version, taken from the root package.json (PROJECT_PROMPT.md section 17.5). */
export const VERSION: string = pkg.version;
