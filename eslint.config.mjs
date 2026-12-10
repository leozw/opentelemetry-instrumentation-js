import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  {
    ignores: ['dist', 'node_modules', 'coverage', '.benchmark-results', '**/*.js', '*.mjs', '*.cjs', 'tests/**', 'benchmarks/**'],
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['instrumentations/factory.ts'],
    rules: {
      // Both SDK entry formats use the same CommonJS instrumentation exports.
      '@typescript-eslint/no-require-imports': ['error', { allowAsImport: true }],
    },
  },
  {
    files: ['scripts/build-sdk.cjs', 'scripts/installed-smoke.cjs', 'scripts/verify-consumer-lock.cjs'],
    languageOptions: {
      globals: {
        __dirname: 'readonly', Buffer: 'readonly', console: 'readonly',
        process: 'readonly', require: 'readonly', URL: 'readonly',
      },
    },
    rules: {
      '@typescript-eslint/no-require-imports': [
        'error',
        { allow: ['^node:(assert/strict|child_process|crypto|events|fs|http|module|path|util)$', '^\\.\\./package\\.json$'] },
      ],
    },
  },
);
