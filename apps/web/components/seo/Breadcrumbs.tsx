import { ChevronRight } from 'lucide-react';

import { Link } from '@/i18n/navigation.ts';

/** Visible breadcrumbs, matching the BreadcrumbList JSON-LD. The last item is the page itself. */
export function Breadcrumbs({
  label,
  items,
}: {
  label: string;
  items: ReadonlyArray<{ name: string; path: string }>;
}) {
  return (
    <nav aria-label={label} className="text-sm text-zinc-600 dark:text-zinc-400">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={item.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />}
            {i === items.length - 1 ? (
              <span aria-current="page">{item.name}</span>
            ) : (
              <Link href={item.path} className="underline-offset-2 hover:underline">
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
