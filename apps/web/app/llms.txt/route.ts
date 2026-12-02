import { getFormat } from '@imgalchemy/formats';

import { DEFAULT_LOCALE } from '@/i18n/config.ts';
import { seoContent } from '@/lib/seo/content.ts';
import { absoluteUrl } from '@/lib/seo/jsonld.ts';
import { CLOUD_ENABLED } from '@/lib/flags.ts';
import { GUIDE_FORMATS, LIVE_HUBS, LIVE_PAIRS } from '@/lib/seo/pairs.ts';

export const dynamic = 'force-static';

/** /llms.txt (spec §13.4), generated at build time from the registry and the English content. */
export async function GET() {
  const { pairs, formats, hubs } = await seoContent(DEFAULT_LOCALE);
  const link = (title: string, path: string, note?: string) =>
    `- [${title}](${absoluteUrl(DEFAULT_LOCALE, path)})${note ? `: ${note}` : ''}`;
  const lines = [
    '# ImgAlchemy',
    '',
    CLOUD_ENABLED
      ? '> Free, private image converter: turn any image into any format. Most conversions run in the browser, so files never leave the device; formats the browser cannot handle use a secure server that deletes files within one hour. No sign-up, no ads.'
      : '> Free, private image converter: turn any image into another format. Conversions run in the browser, so files never leave the device. No sign-up, no ads.',
    '',
    '## Converter',
    link('ImgAlchemy image converter', '/', 'drop images, pick a format, download'),
    link('Supported formats', '/formats'),
    '',
    '## Conversions',
    ...LIVE_PAIRS.filter((p) => pairs[p.slug]).map((p) =>
      link(`${p.fromLabel} to ${p.toLabel}`, `/${p.slug}`, pairs[p.slug]?.answer),
    ),
    '',
    '## Convert to a format',
    ...LIVE_HUBS.filter((f) => hubs[f]).map((f) => link(hubs[f]?.title ?? f, `/convert/${f}`)),
    '',
    '## Format guides',
    ...GUIDE_FORMATS.filter((f) => formats[f]).map((f) =>
      link(getFormat(f).label, `/formats/${f}`, formats[f]?.answer),
    ),
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
