import { ofetch } from 'ofetch';
import { env } from '@/env';

export const api = ofetch.create({
  baseURL: env.VITE_API_URL,
  credentials: 'include',
  cache: 'no-store',
  retry: 0,
  onResponseError({ response, request }) {
    const requestUrl = typeof request === 'string' ? request : request.url;
    if (
      response.status === 401 &&
      !requestUrl.includes('/auth/login') &&
      !requestUrl.includes('/auth/me') &&
      window.location.pathname !== '/auth/login'
    ) {
      window.location.assign('/auth/login');
    }
  },
});
