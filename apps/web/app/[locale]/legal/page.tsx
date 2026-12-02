import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { Locale } from '@/i18n/config.ts';
import { Link } from '@/i18n/navigation.ts';
import { alternatesFor } from '@/lib/alternates.ts';
import { CLOUD_ENABLED } from '@/lib/flags.ts';
import { LEGAL, PENDING } from '@/lib/legal.ts';

/**
 * `/legal`: mentions légales (French law, LCEN art. 6), spec §11. The notice itself is written in
 * French, the language of the law it follows; the title and introduction are translated.
 */
export async function generateMetadata({
  params,
}: PageProps<'/[locale]/legal'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale });
  return {
    title: t('legal.notice.title'),
    description: t('legal.notice.description'),
    alternates: alternatesFor(locale, '/legal'),
  };
}

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      <div className="flex flex-col gap-2 text-zinc-700 dark:text-zinc-300">{children}</div>
    </section>
  );
}

export default async function LegalNoticePage({ params }: PageProps<'/[locale]/legal'>) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  // The notice is French: an undecided value reads "à compléter" whatever the page language.
  const v = (value: string) => (value === PENDING ? '[à compléter]' : value);
  const { publisher, host, email } = LEGAL;
  // v1: no conversion server to declare (lib/flags.ts).
  const apiHost = CLOUD_ENABLED ? LEGAL.processors.find((p) => p.role === 'apiHost') : undefined;

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{t('legal.notice.title')}</h1>
        {locale !== 'fr' && (
          <p className="text-lg text-zinc-700 dark:text-zinc-300">{t('legal.notice.intro')}</p>
        )}
      </header>
      <div lang="fr" dir="ltr" className="flex flex-col gap-8">
        <Part id="editeur" title="Éditeur du site">
          <p>
            Le site ImgAlchemy est édité par {v(publisher.name)}, {v(publisher.status)}, dont
            l’adresse est {v(publisher.address)}.
          </p>
          <p>Contact : {v(email)}</p>
        </Part>
        <Part id="directeur" title="Directeur de la publication">
          <p>{v(publisher.director)}</p>
        </Part>
        <Part id="hebergement" title="Hébergement">
          <p>
            Le site est hébergé par {v(host.name)}, {v(host.address)}, téléphone : {v(host.phone)}.
          </p>
          {apiHost && (
            <p>
              Le serveur de conversion est hébergé par {v(apiHost.name)} ({v(apiHost.country)}).
            </p>
          )}
        </Part>
        <Part id="propriete" title="Propriété intellectuelle">
          <p>
            Le code source d’ImgAlchemy est publié sous licence MIT. Le nom, le logo et les textes
            du site restent la propriété de l’éditeur. Les images converties restent la propriété de
            leurs auteurs : l’éditeur ne revendique aucun droit sur elles.
          </p>
        </Part>
        <Part id="donnees" title="Données personnelles">
          <p>
            Le traitement des fichiers et des données est décrit dans la{' '}
            <Link href="/privacy" locale="fr" className="underline underline-offset-2">
              politique de confidentialité
            </Link>
            . Pour exercer vos droits, écrivez à {v(email)}. Vous pouvez aussi saisir la CNIL.
          </p>
        </Part>
      </div>
    </article>
  );
}
