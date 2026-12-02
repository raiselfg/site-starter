import { z } from 'zod';

export const changePasswordSchema = z
  .object({
    current_password: z
      .string()
      .min(6, 'Текущий пароль должен содержать не менее 6 символов')
      .max(128, 'Текущий пароль должен содержать не более 128 символов'),
    new_password: z
      .string()
      .min(6, 'Новый пароль должен содержать не менее 6 символов')
      .max(128, 'Новый пароль должен содержать не более 128 символов'),
    confirm_password: z
      .string()
      .min(6, 'Подтвердите новый пароль')
      .max(128, 'Пароль должен содержать не более 128 символов'),
  })
  .refine((data) => data.new_password !== data.current_password, {
    error: 'Новый пароль должен отличаться от текущего',
    path: ['new_password'],
  })
  .refine((data) => data.new_password === data.confirm_password, {
    error: 'Пароли не совпадают',
    path: ['confirm_password'],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
