import {
  type InferOutput,
  minLength,
  object,
  pipe,
  string,
  url,
} from 'valibot';

export const webEnvSchema = object({
  API_URL: pipe(string(), url()),
  SITE_URL: pipe(string(), url()),
  MEDIA_URL: pipe(string(), url()),
  REVALIDATE_SECRET: pipe(string(), minLength(1)),
});

export type WebEnv = InferOutput<typeof webEnvSchema>;
