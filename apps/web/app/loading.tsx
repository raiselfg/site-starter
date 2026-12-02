import { Skeleton } from '@workspace/ui/components/skeleton';

export default function Loading() {
  return (
    <main className='mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-4 px-6 py-16'>
      <div role='status' className='space-y-4'>
        <span className='sr-only'>Загружаем страницу…</span>
        <Skeleton className='h-9 w-64 max-w-full motion-reduce:animate-none' />
        <Skeleton className='h-5 w-96 max-w-full motion-reduce:animate-none' />
      </div>
    </main>
  );
}
