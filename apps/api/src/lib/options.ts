import { COMMON_OPTIONS, type FormatId, type OptionDef, getFormat } from '@imgalchemy/formats';
import { z } from 'zod';

/** zod schema of one registry option (spec §8.3). */
function fieldOf(def: OptionDef): z.ZodType {
  switch (def.type) {
    case 'range':
      return z
        .number()
        .min(def.min)
        .max(def.max)
        .refine((v) => Number.isInteger((v - def.min) / def.step), `must be a step of ${def.step}`);
    case 'boolean':
      return z.boolean();
    case 'select':
      return z.enum(def.choices as [string, ...string[]]);
    case 'color':
      return z.string().regex(/^#[0-9a-f]{6}$/i, 'must be a #rrggbb color');
    default:
      return z.never();
  }
}

/**
 * Validates the `options` field of POST /convert for the target format: only the options the
 * registry defines for it (plus keepMetadata), each within its range. Missing options take the
 * registry default; unknown ones are refused.
 */
export function parseOptions(
  to: FormatId,
  raw: unknown,
): { ok: true; options: Record<string, unknown> } | { ok: false; issues: string[] } {
  const defs = [...getFormat(to).options, ...COMMON_OPTIONS];
  const schema = z.strictObject(
    Object.fromEntries(defs.map((def) => [def.key, fieldOf(def).optional()])),
  );
  const result = schema.safeParse(raw);
  if (!result.success) {
    return {
      ok: false,
      issues: result.error.issues.map((i) => `${i.path.join('.') || 'options'}: ${i.message}`),
    };
  }
  const options: Record<string, unknown> = {};
  for (const def of defs) options[def.key] = result.data[def.key] ?? def.default;
  return { ok: true, options };
}
