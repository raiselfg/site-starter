import { z } from 'zod';

export const userSchema = z.object({
  id: z.string(),
  login: z.string(),
  created_at: z.string(),
});

export type User = z.infer<typeof userSchema>;

export const loginSchema = z.object({
  login: z
    .string()
    .trim()
    .min(3, 'Логин должен содержать не менее 3 символов')
    .max(32, 'Логин должен содержать не более 32 символов'),
  password: z
    .string()
    .min(6, 'Пароль должен содержать не менее 6 символов')
    .max(128, 'Пароль должен содержать не более 128 символов'),
});

export type LoginValues = z.infer<typeof loginSchema>;
