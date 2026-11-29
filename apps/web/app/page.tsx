import { FORMAT_IDS } from '@imgalchemy/formats';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="bg-linear-to-r from-accent to-accent-light bg-clip-text text-5xl font-bold tracking-tight text-transparent">
        ImgAlchemy
      </h1>
      <p className="text-lg text-zinc-600 dark:text-zinc-400">
        Turn any image into any format. Private, instant, free.
      </p>
      <p className="text-sm text-zinc-500">
        {FORMAT_IDS.length} formats coming soon:{' '}
        <span className="font-mono">{FORMAT_IDS.join(' · ').toUpperCase()}</span>
      </p>
    </main>
  );
}
