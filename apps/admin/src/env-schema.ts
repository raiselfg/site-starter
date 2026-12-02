import { z } from 'zod';

export const adminEnvSchema = z.object({
  VITE_API_URL: z.url(),
  VITE_MEDIA_URL: z.url(),
});

export type AdminEnv = z.infer<typeof adminEnvSchema>;
