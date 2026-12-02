import { getRouteApi } from '@tanstack/react-router';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@workspace/ui/components/alert-dialog';
import { Button } from '@workspace/ui/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@workspace/ui/components/card';
import { useState } from 'react';
import { useLogoutAllMutation } from '@/features/auth/auth-api';
import { ChangePasswordForm } from './change-password-form';

const adminRoute = getRouteApi('/_admin');

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium',
});

function formatAccountDate(isoDate: string) {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? isoDate : dateFormatter.format(date);
}

export function ProfilePage() {
  const { user } = adminRoute.useRouteContext();
  const [confirmLogoutAllOpen, setConfirmLogoutAllOpen] = useState(false);
  const logoutAllMutation = useLogoutAllMutation(() =>
    setConfirmLogoutAllOpen(false),
  );

  return (
    <div className='max-w-xl space-y-8'>
      <header className='space-y-1.5'>
        <h1 className='text-2xl font-semibold tracking-tight'>Профиль</h1>
        <p className='text-sm text-muted-foreground'>
          {user.login} • создан {formatAccountDate(user.created_at)}
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Смена пароля</CardTitle>
          <CardDescription>
            После смены пароля все активные сессии завершатся и потребуется
            войти заново.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            Завершить все активные сеансы на всех устройствах, включая текущую.
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AlertDialog
            open={confirmLogoutAllOpen}
            onOpenChange={(open) => {
              if (!logoutAllMutation.isPending) setConfirmLogoutAllOpen(open);
            }}
          >
            <AlertDialogTrigger
              render={
                <Button
                  type='button'
                  variant='destructive'
                  size='lg'
                  className='h-11 w-full sm:w-auto'
                />
              }
            >
              Выйти со всех устройств
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Выйти со всех устройств?</AlertDialogTitle>
                <AlertDialogDescription>
                  Все активные сессии аккаунта «{user.login}» будут завершены, и
                  потребуется повторный вход.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={logoutAllMutation.isPending}>
                  Отмена
                </AlertDialogCancel>
                <AlertDialogAction
                  variant='destructive'
                  disabled={logoutAllMutation.isPending}
                  onClick={() => logoutAllMutation.mutate()}
                >
                  {logoutAllMutation.isPending
                    ? 'Завершаем…'
                    : 'Выйти со всех устройств'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
