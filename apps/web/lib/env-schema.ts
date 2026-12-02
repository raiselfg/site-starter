import { z } from 'zod';

export const webEnvSchema = z.object({
  API_URL: z.url(),
  SITE_URL: z.url(),
});

export type WebEnv = z.infer<typeof webEnvSchema>;
