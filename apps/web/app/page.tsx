export default function Home() {
  return (
    <main className='mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-12 px-6 py-16'>
      <section className='space-y-4'>
        <h1 className='text-3xl font-bold tracking-tight'>Стартовый шаблон</h1>
        <p className='max-w-prose leading-relaxed text-muted-foreground'>
          Базовая заготовка публичного сайта на Next.js, Tailwind CSS и
          компонентах <code className='font-mono'>@workspace/ui</code>.
        </p>
      </section>
    </main>
  );
}
