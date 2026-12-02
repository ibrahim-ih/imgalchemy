import { Clock } from 'lucide-react';

import { Link } from '@/i18n/navigation.ts';

import { LinkGrid, pillClass } from './Prose.tsx';

/**
 * Shown instead of the converter on the page of a conversion that needs our server while the
 * cloud is off (v1, lib/flags.ts), with links to conversions that work today.
 */
export function ComingSoon({
  title,
  text,
  links,
}: {
  title: string;
  text: string;
  links: ReadonlyArray<{ href: string; label: string }>;
}) {
  return (
    <section
      aria-labelledby="coming-soon"
      className="flex flex-col gap-4 rounded-(--radius-card) border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-50"
    >
      <h2 id="coming-soon" className="flex items-center gap-2 text-lg font-semibold">
        <Clock className="size-5 shrink-0" aria-hidden="true" />
        {title}
      </h2>
      <p>{text}</p>
      <LinkGrid>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={`${pillClass} bg-white dark:bg-zinc-900`}>
              {l.label}
            </Link>
          </li>
        ))}
      </LinkGrid>
    </section>
  );
}
