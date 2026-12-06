import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { ToolPage, toolMetadata } from '@/components/seo/ToolPage.tsx';
import type { Locale } from '@/i18n/config.ts';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/compress'>): Promise<Metadata> {
  return toolMetadata((await params).locale as Locale, 'compress');
}

export default async function CompressPage({ params }: PageProps<'/[locale]/compress'>) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <ToolPage locale={locale} tool="compress" />;
}
