'use client';

import { useEffect } from 'react';
import { Button } from '@workspace/ui/components/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Ошибка загрузки страницы', error);
  }, [error]);
  return (
    <main className='mx-auto flex max-w-4xl flex-1 flex-col items-start justify-center gap-5 px-6 py-20'>
      <h1 className='text-3xl font-medium'>Не удалось загрузить страницу</h1>
      <p className='text-muted-foreground'>Попробуйте ещё раз.</p>
      <Button onClick={reset}>Повторить</Button>
    </main>
  );
}
