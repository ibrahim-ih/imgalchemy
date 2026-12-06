import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { ToolPage, toolMetadata } from '@/components/seo/ToolPage.tsx';
import type { Locale } from '@/i18n/config.ts';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/resize'>): Promise<Metadata> {
  return toolMetadata((await params).locale as Locale, 'resize');
}

export default async function ResizePage({ params }: PageProps<'/[locale]/resize'>) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <ToolPage locale={locale} tool="resize" />;
}
