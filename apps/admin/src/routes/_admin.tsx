import { createFileRoute, redirect, useRouter } from '@tanstack/react-router';
import { FetchError } from 'ofetch';
import { AdminLayout } from '@/components/admin-layout';
import { NotFound } from '@/components/not-found';
import { QueryState } from '@/components/query-state';
import { fetchCurrentUser } from '@/features/auth/auth-api';
import { errorMessage, notifyError } from '@/lib/errors';

export const Route = createFileRoute('/_admin')({
  beforeLoad: async () => {
    try {
      const user = await fetchCurrentUser();
      return { user };
    } catch (error) {
      if (error instanceof FetchError && error.statusCode === 401)
        throw redirect({ to: '/auth/login' });
      notifyError('Не удалось проверить сессию', errorMessage(error));
      throw error;
    }
  },
  component: AdminLayout,
  notFoundComponent: () => <NotFound embedded />,
  errorComponent: ({ error }) => <AuthError error={error} />,
});

function AuthError({ error }: { error: unknown }) {
  const router = useRouter();
  return (
    <main className='mx-auto max-w-lg p-6'>
      <QueryState
        loading={false}
        error={error}
        retry={() => router.invalidate()}
      />
    </main>
  );
}
