import { Link } from '@tanstack/react-router';
import { buttonVariants } from '@workspace/ui/components/button';

export function NotFound({ embedded = false }: { embedded?: boolean }) {
  const content = (
    <div className='w-full max-w-sm space-y-4'>
      <p className='text-xs font-medium text-muted-foreground'>404</p>
      <div className='space-y-1.5'>
        <h1 className='text-2xl font-semibold tracking-tight'>
          Страница не найдена
        </h1>
        <p className='text-sm text-muted-foreground'>
          Запрошенная страница не существует или была перемещена.
        </p>
      </div>
      <Link to='/' className={buttonVariants()}>
        На главную
      </Link>
    </div>
  );

  if (embedded) return content;

  return (
    <main className='flex min-h-svh items-center justify-center bg-background px-6 py-12'>
      {content}
    </main>
  );
}
