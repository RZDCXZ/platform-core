import { createNestJSConfig } from '@repo/eslint-config/nestjs';

export default createNestJSConfig({
  project: './tsconfig.json',
  tsconfigRootDir: import.meta.dirname,
  customRules: {
    '@typescript-eslint/no-explicit-any': 'off',
    'no-extra-boolean-cast': 'off',
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_|error|err|e|ex'
      }
    ],
  },
});