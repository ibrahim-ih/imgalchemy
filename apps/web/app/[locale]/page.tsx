import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { DropZone } from '@/components/DropZone.tsx';
import { FileQueue } from '@/components/FileQueue.tsx';
import { RejectedNotice } from '@/components/RejectedNotice.tsx';
import type { Locale } from '@/i18n/config.ts';
import { alternatesFor } from '@/lib/alternates.ts';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: alternatesFor(locale as Locale, '/') };
}

/** The home page is the tool (section 3, rule 1): headline, drop zone, then the queue. */
export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-4 py-6 sm:py-10">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          {t('home.hero.title')}
        </h1>
        <p className="text-pretty text-zinc-600 dark:text-zinc-400">{t('home.hero.subtitle')}</p>
        <p className="text-sm font-medium text-violet-900 dark:text-violet-200">
          {t('home.hero.free')}
        </p>
      </div>
      <DropZone />
      <RejectedNotice />
      <FileQueue />
    </div>
  );
}
