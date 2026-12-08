import 'server-only';
import { parse } from 'valibot';
import { webEnvSchema } from '@/lib/env-schema';

/** Validated server environment variables. */
export const env = parse(webEnvSchema, process.env);
