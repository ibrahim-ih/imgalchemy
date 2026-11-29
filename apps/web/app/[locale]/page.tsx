import type { Metadata } from 'next';
import { FORMAT_IDS } from '@imgalchemy/formats';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import type { Locale } from '@/i18n/config.ts';
import { alternatesFor } from '@/lib/alternates.ts';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: alternatesFor(locale as Locale, '/') };
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
        {t('home.hero.title')}
      </h1>
      <p className="text-lg text-pretty text-zinc-600 dark:text-zinc-400">
        {t('home.hero.subtitle')}
      </p>
      <p className="rounded-full bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-900 dark:bg-violet-950 dark:text-violet-100">
        {t('home.hero.free')}
      </p>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {t('home.comingSoon', { count: FORMAT_IDS.length })}
      </p>
    </div>
  );
}
