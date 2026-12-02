import 'server-only';
import { webEnvSchema } from '@/lib/env-schema';

/** Validated server environment variables for `apps/web`. */
export const env = webEnvSchema.parse(process.env);
