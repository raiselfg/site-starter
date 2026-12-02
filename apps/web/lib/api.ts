import 'server-only';
import { ofetch } from 'ofetch';
import { env } from '@/lib/env';

export const api = ofetch.create({
  baseURL: env.API_URL,
  retry: 0,
  timeout: 10000,
});
