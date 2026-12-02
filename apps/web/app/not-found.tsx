import Link from 'next/link';
import { buttonVariants } from '@workspace/ui/components/button';

export default function NotFound() {
  return (
    <main className='mx-auto flex w-full max-w-4xl flex-1 flex-col items-start justify-center gap-5 px-6 py-20'>
      <p className='text-xs font-medium text-muted-foreground'>404</p>
      <div className='space-y-1.5'>
        <h1 className='text-3xl font-medium tracking-tight'>
          Страница не найдена
        </h1>
        <p className='text-muted-foreground'>
          Запрошенная страница не существует или была перемещена.
        </p>
      </div>
      <Link href='/' className={buttonVariants()}>
        На главную
      </Link>
    </main>
  );
}
