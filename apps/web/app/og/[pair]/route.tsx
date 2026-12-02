import { getFormat } from '@imgalchemy/formats';
import { ImageResponse } from 'next/og';

import { LOGO_SVG } from '@/lib/brand.ts';
import { PAIRS, findPair } from '@/lib/seo/pairs.ts';

export const dynamic = 'force-static';

/** The flask logo, inlined for the image renderer. */
const LOGO = `data:image/svg+xml;base64,${Buffer.from(LOGO_SVG).toString('base64')}`;

export function generateStaticParams() {
  return PAIRS.map((p) => ({ pair: p.slug }));
}

/**
 * Open Graph image of a pair page (spec §12.2), 1200×630. Only the logo and the format names,
 * which are never translated (spec §14.5): no text to translate inside an image (§14.4), so the
 * same image serves every language.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ pair: string }> }) {
  const pair = findPair((await params).pair);
  if (!pair) return new Response('Not found', { status: 404 });
  const chip = (label: string, color: string) => (
    <div
      style={{
        display: 'flex',
        padding: '28px 48px',
        borderRadius: 32,
        background: `${color}26`,
        border: `4px solid ${color}`,
        color: '#18181b',
        fontSize: 96,
        fontWeight: 700,
      }}
    >
      {label}
    </div>
  );
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 56,
        background: 'linear-gradient(135deg, #ffffff 0%, #f5f3ff 100%)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        {chip(pair.fromLabel, getFormat(pair.from).color)}
        <div style={{ display: 'flex', fontSize: 96, color: '#6d28d9' }}>→</div>
        {chip(pair.toLabel, getFormat(pair.to).color)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not a page */}
        <img src={LOGO} width={72} height={72} alt="" />
        <div style={{ display: 'flex', fontSize: 56, fontWeight: 700, color: '#18181b' }}>
          ImgAlchemy
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
