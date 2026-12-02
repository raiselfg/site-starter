import config from '@workspace/eslint-config/vite';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  ...config,
  {
    files: ['src/components/*.tsx', 'src/hooks/*.ts'],
    rules: {
      // Preserve generated shadcn/ui components without modifying vendor code.
      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/no-confusing-void-expression': 'off',
    },
  },
]);
