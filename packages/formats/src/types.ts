/** Format registry types (PROJECT_PROMPT.md section 8.1). The registry itself and `route()` land in roadmap step 2. */

export const FORMAT_IDS = [
  'jpg',
  'png',
  'webp',
  'avif',
  'gif',
  'jxl',
  'heic',
  'svg',
  'bmp',
  'ico',
  'tiff',
  'tga',
  'psd',
  'raw',
  'pdf',
] as const;

export type FormatId = (typeof FORMAT_IDS)[number];

export type Engine = 'native' | 'wasm' | 'server';

export type OptionDef =
  | {
      key: string;
      type: 'range';
      min: number;
      max: number;
      step: number;
      default: number;
      labelKey: string;
    }
  | { key: string; type: 'boolean'; default: boolean; labelKey: string }
  | { key: string; type: 'select'; choices: string[]; default: string; labelKey: string }
  | { key: string; type: 'color'; default: string; labelKey: string };

export interface FormatDef {
  id: FormatId;
  /** Display name, e.g. "JPEG". Never translated. */
  label: string;
  /** File extensions without the dot, e.g. ['jpg', 'jpeg', 'jfif', 'jpe']. */
  extensions: string[];
  /** Extra SEO slugs mapping to this format, e.g. raw: ['nef', 'cr2', …]. */
  slugAliases: string[];
  mime: string[];
  /** Chip color (hex). */
  color: string;
  magic: Array<{ offset: number; bytes: number[] }>;
  /** Engines that can read it, by preference. */
  decode: Engine[];
  /** Engines that can write it, by preference ([] = input only). */
  encode: Engine[];
  features: {
    transparency: boolean;
    animation: boolean;
    lossy: boolean;
    lossless: boolean;
    multiPage: boolean;
    metadata: boolean;
  };
  /** Output options (if encodable). */
  options: OptionDef[];
  seo: { popularAsSource: boolean; popularAsTarget: boolean };
}

export interface ConvertOptions {
  /** 1–100 */
  quality?: number;
  lossless?: boolean;
  effort?: number;
  /** Default false (privacy: strips GPS). */
  keepMetadata?: boolean;
  /** Hex color, used when dropping alpha. */
  background?: string;
  resize?: {
    width?: number;
    height?: number;
    fit: 'contain' | 'cover' | 'inside' | 'fill';
    withoutEnlargement: boolean;
  };
  rotate?: 0 | 90 | 180 | 270;
  flip?: 'h' | 'v';
  pages?: 'all' | number[];
  /** Pattern, default '{name}.{ext}'. */
  rename?: string;
  /** Format-specific options (e.g. icoSizes). */
  [k: string]: unknown;
}

export function isFormatId(value: unknown): value is FormatId {
  return typeof value === 'string' && (FORMAT_IDS as readonly string[]).includes(value);
}
