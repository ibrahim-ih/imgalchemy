import { base } from '@imgalchemy/config/eslint';
import { next } from '@imgalchemy/config/eslint-next';

export default [
  {
    ignores: [
      '**/node_modules/',
      '**/.next/',
      '**/out/',
      '**/dist/',
      '**/coverage/',
      '**/next-env.d.ts',
    ],
  },
  ...base,
  ...next('apps/web'),
];
