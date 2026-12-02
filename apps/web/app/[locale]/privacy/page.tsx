import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { LegalArticle } from '@/components/legal/LegalArticle.tsx';
import { legalContent } from '@/content/legal/index.ts';
import { type Locale, getLocaleConfig } from '@/i18n/config.ts';
import { alternatesFor } from '@/lib/alternates.ts';
import { LEGAL } from '@/lib/legal.ts';
import { formatDate } from '@/lib/seo/content.ts';

/** `/privacy` (spec §4, §11), in every language. */
export async function generateMetadata({
  params,
}: PageProps<'/[locale]/privacy'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const doc = legalContent(locale).privacy;
  return {
    title: doc.title,
    description: doc.description,
    alternates: alternatesFor(locale, '/privacy'),
  };
}

export default async function PrivacyPage({ params }: PageProps<'/[locale]/privacy'>) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const date = formatDate(LEGAL.updated, getLocaleConfig(locale).intl);
  return <LegalArticle doc={legalContent(locale).privacy} date={date} />;
}
