import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@workspace/ui/components/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import { useForm } from 'react-hook-form';
import { notifyInvalidForm } from '@/lib/errors';
import { loginSchema, type LoginValues } from '../auth-schema';

type LoginFormProps = {
  onLogin: (values: LoginValues) => Promise<string | undefined>;
};

export function LoginForm({ onLogin }: LoginFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { login: '', password: '' },
  });

  return (
    <form
      onSubmit={handleSubmit(
        async (values) => {
          const message = await onLogin(values);
          if (message) setError('root.server', { message });
        },
        () => notifyInvalidForm('Не удалось войти'),
      )}
      onChange={() => clearErrors('root.server')}
      noValidate
    >
      <FieldGroup>
        <Field data-invalid={!!errors.login} className='gap-2'>
          <FieldLabel htmlFor='login'>
            Логин <span aria-hidden='true'>*</span>
          </FieldLabel>
          <Input
            id='login'
            readOnly={isSubmitting}
            className='h-11'
            aria-required='true'
            autoComplete='username'
            placeholder='Введите логин'
            aria-invalid={!!errors.login}
            aria-describedby={errors.login ? 'login-error' : undefined}
            {...register('login')}
          />
          {errors.login && (
            <FieldError id='login-error' errors={[errors.login]} />
          )}
        </Field>
        <Field data-invalid={!!errors.password} className='gap-2'>
          <FieldLabel htmlFor='password'>
            Пароль <span aria-hidden='true'>*</span>
          </FieldLabel>
          <Input
            id='password'
            readOnly={isSubmitting}
            className='h-11'
            type='password'
            aria-required='true'
            autoComplete='current-password'
            placeholder='Введите пароль'
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')}
          />
          {errors.password && (
            <FieldError id='password-error' errors={[errors.password]} />
          )}
        </Field>
        <FieldError errors={[errors.root?.server]} />
        <Button
          type='submit'
          size='lg'
          className='h-11 w-full'
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Входим…' : 'Войти'}
        </Button>
      </FieldGroup>
    </form>
  );
}
