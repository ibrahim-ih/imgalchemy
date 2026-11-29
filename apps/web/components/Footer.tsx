import { getTranslations } from 'next-intl/server';

import { LanguageSwitcher } from './LanguageSwitcher.tsx';

const GITHUB_URL = 'https://github.com/ibrahim-ih/imgalchemy';

export async function Footer() {
  const t = await getTranslations();
  return (
    <footer className="mt-auto border-t border-zinc-200 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center">
        <p className="sm:me-auto">{t('footer.tagline')}</p>
        <a
          href={GITHUB_URL}
          className="min-h-11 content-center rounded-lg hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-accent dark:hover:text-zinc-100"
        >
          {t('footer.github')}
        </a>
        <LanguageSwitcher placement="up" />
      </div>
    </footer>
  );
}
