import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { FetchError } from 'ofetch';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { errorMessage, notifyError } from '@/lib/errors';
import { userSchema, type LoginValues, type User } from './auth-schema';

export async function fetchCurrentUser(): Promise<User> {
  return userSchema.parse(await api('/auth/me'));
}

export async function loginWithPassword(values: LoginValues): Promise<User> {
  return userSchema.parse(
    await api('/auth/login', { method: 'POST', body: values }),
  );
}

export async function changePassword(body: {
  current_password: string;
  new_password: string;
}): Promise<void> {
  await api('/auth/change-password', { method: 'POST', body });
}

function useSessionLogoutMutation(
  endpoint: '/auth/logout' | '/auth/logout-all',
  options: {
    successMessage: string;
    errorTitle: string;
    onDone?: () => void;
  },
) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function finishSession(showToast: boolean) {
    options.onDone?.();
    queryClient.clear();
    if (showToast) toast.success(options.successMessage);
    await navigate({ to: '/auth/login' });
  }

  return useMutation({
    mutationFn: () => api(endpoint, { method: 'POST' }),
    onSuccess: () => finishSession(true),
    onError: async (error) => {
      if (error instanceof FetchError && error.statusCode === 401) {
        await finishSession(false);
        return;
      }
      notifyError(options.errorTitle, errorMessage(error));
    },
  });
}

export function useLogoutMutation(onDone?: () => void) {
  return useSessionLogoutMutation('/auth/logout', {
    successMessage: 'Выход выполнен',
    errorTitle: 'Не удалось выйти',
    onDone,
  });
}

export function useLogoutAllMutation(onDone?: () => void) {
  return useSessionLogoutMutation('/auth/logout-all', {
    successMessage: 'Выход со всех устройств выполнен',
    errorTitle: 'Не удалось завершить сессии',
    onDone,
  });
}
