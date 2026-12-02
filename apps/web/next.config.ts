import path from 'node:path';
import type { NextConfig } from 'next';
import { webEnvSchema } from './lib/env-schema';

if (
  process.env.SKIP_ENV_VALIDATION !== '1' &&
  !process.argv.includes('typegen')
) {
  webEnvSchema.parse(process.env);
}

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../..'),
  cacheComponents: true,
  partialPrefetching: true,
  experimental: { serverActions: { bodySizeLimit: '16mb' } },
  reactCompiler: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
