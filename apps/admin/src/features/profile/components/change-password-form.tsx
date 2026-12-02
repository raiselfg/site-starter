import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@workspace/ui/components/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import { FetchError } from 'ofetch';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { changePassword } from '@/features/auth/auth-api';
import { errorMessage, notifyInvalidForm } from '@/lib/errors';
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from '../profile-schema';

export function ChangePasswordForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
  });

  async function onSubmit(values: ChangePasswordValues) {
    try {
      await changePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      });
    } catch (error) {
      if (error instanceof FetchError && error.statusCode === 400) {
        setError('current_password', {
          message: errorMessage(error),
        });
        return;
      }
      setError('root.server', { message: errorMessage(error) });
      return;
    }

    queryClient.clear();
    toast.success('Пароль обновлён. Войдите с новым паролем.');
    await navigate({ to: '/auth/login' });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () =>
        notifyInvalidForm('Не удалось сменить пароль'),
      )}
      onChange={() => clearErrors('root.server')}
      noValidate
    >
      <FieldGroup>
        <Field data-invalid={!!errors.current_password} className='gap-2'>
          <FieldLabel htmlFor='current_password'>
            Текущий пароль <span aria-hidden='true'>*</span>
          </FieldLabel>
          <Input
            id='current_password'
            type='password'
            readOnly={isSubmitting}
            className='h-11'
            aria-required='true'
            autoComplete='current-password'
            placeholder='Введите текущий пароль'
            aria-invalid={!!errors.current_password}
            aria-describedby={
              errors.current_password ? 'current-password-error' : undefined
            }
            {...register('current_password')}
          />
          {errors.current_password && (
            <FieldError
              id='current-password-error'
              errors={[errors.current_password]}
            />
          )}
        </Field>

        <Field data-invalid={!!errors.new_password} className='gap-2'>
          <FieldLabel htmlFor='new_password'>
            Новый пароль <span aria-hidden='true'>*</span>
          </FieldLabel>
          <Input
            id='new_password'
            type='password'
            readOnly={isSubmitting}
            className='h-11'
            aria-required='true'
            autoComplete='new-password'
            placeholder='Минимум 6 символов'
            aria-invalid={!!errors.new_password}
            aria-describedby={
              errors.new_password ? 'new-password-error' : undefined
            }
            {...register('new_password')}
          />
          {errors.new_password && (
            <FieldError
              id='new-password-error'
              errors={[errors.new_password]}
            />
          )}
        </Field>

        <Field data-invalid={!!errors.confirm_password} className='gap-2'>
          <FieldLabel htmlFor='confirm_password'>
            Подтвердите новый пароль <span aria-hidden='true'>*</span>
          </FieldLabel>
          <Input
            id='confirm_password'
            type='password'
            readOnly={isSubmitting}
            className='h-11'
            aria-required='true'
            autoComplete='new-password'
            placeholder='Повторите новый пароль'
            aria-invalid={!!errors.confirm_password}
            aria-describedby={
              errors.confirm_password ? 'confirm-password-error' : undefined
            }
            {...register('confirm_password')}
          />
          {errors.confirm_password && (
            <FieldError
              id='confirm-password-error'
              errors={[errors.confirm_password]}
            />
          )}
        </Field>

        <FieldError errors={[errors.root?.server]} />

        <Button
          type='submit'
          size='lg'
          className='h-11 w-full sm:w-auto'
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Сохраняем…' : 'Сменить пароль'}
        </Button>
      </FieldGroup>
    </form>
  );
}
