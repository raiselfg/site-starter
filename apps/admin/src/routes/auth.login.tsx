import { createFileRoute, redirect } from '@tanstack/react-router';
import { fetchCurrentUser } from '@/features/auth/auth-api';
import { LoginPage } from '@/features/auth/components/login-page';

export const Route = createFileRoute('/auth/login')({
  beforeLoad: async () => {
    try {
      await fetchCurrentUser();
    } catch {
      return;
    }
    throw redirect({ to: '/' });
  },
  component: LoginPage,
});
