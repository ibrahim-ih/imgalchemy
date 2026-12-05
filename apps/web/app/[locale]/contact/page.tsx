import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import type { Locale } from '@/i18n/config.ts';
import { alternatesFor } from '@/lib/alternates.ts';
import { LEGAL } from '@/lib/legal.ts';

/**
 * `/contact`: how to reach the project. A static site run by one person: no form and no
 * third-party form service, only GitHub issues (public, tracked) and the contact address
 * (Cloudflare Email Routing).
 */
export async function generateMetadata({
  params,
}: PageProps<'/[locale]/contact'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale });
  return {
    title: t('contact.title'),
    description: t('contact.description'),
    alternates: alternatesFor(locale, '/contact'),
  };
}

const cardClass =
  'flex flex-col gap-3 rounded-(--radius-card) border border-zinc-200 p-5 dark:border-zinc-800';
const actionClass =
  'inline-flex min-h-11 items-center self-start rounded-lg font-medium text-accent underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-accent dark:text-violet-300';

export default async function ContactPage({ params }: PageProps<'/[locale]/contact'>) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const { repository, email } = LEGAL;

  const cards = [
    {
      id: 'bug',
      title: t('contact.bug.title'),
      text: t('contact.bug.text'),
      action: t('contact.bug.action'),
      href: `${repository}/issues/new?template=bug.yml`,
    },
    {
      id: 'feature',
      title: t('contact.feature.title'),
      text: t('contact.feature.text'),
      action: t('contact.feature.action'),
      href: `${repository}/issues/new?template=feature.yml`,
    },
    {
      id: 'security',
      title: t('contact.security.title'),
      text: t('contact.security.text'),
      action: t('contact.security.action'),
      href: `${repository}/security/advisories/new`,
    },
  ];

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-balance">{t('contact.heading')}</h1>
        <p className="text-lg text-pretty text-zinc-700 dark:text-zinc-300">{t('contact.intro')}</p>
      </header>

      <section aria-labelledby="email" className={cardClass}>
        <h2 id="email" className="text-xl font-semibold">
          {t('contact.email.title')}
        </h2>
        <p className="text-zinc-700 dark:text-zinc-300">{t('contact.email.text')}</p>
        <a href={`mailto:${email}`} className={`${actionClass} text-lg`} dir="ltr">
          {email}
        </a>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <section
            key={card.id}
            aria-labelledby={card.id}
            // Security spans the row: two cards side by side, then the private channel.
            className={card.id === 'security' ? `${cardClass} sm:col-span-2` : cardClass}
          >
            <h2 id={card.id} className="text-lg font-semibold">
              {card.title}
            </h2>
            <p className="text-zinc-700 dark:text-zinc-300">{card.text}</p>
            <a href={card.href} className={`${actionClass} mt-auto`}>
              {card.action}
            </a>
          </section>
        ))}
      </div>

      <div className="flex flex-col gap-2 text-sm text-zinc-600 dark:text-zinc-400">
        <p>{t('contact.githubNote')}</p>
        <p>{t('contact.privacy')}</p>
      </div>
    </article>
  );
}
