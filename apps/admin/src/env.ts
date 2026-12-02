import { adminEnvSchema } from './env-schema';

/** Validated runtime environment variables for `apps/admin`. */
export const env = adminEnvSchema.parse(import.meta.env);
