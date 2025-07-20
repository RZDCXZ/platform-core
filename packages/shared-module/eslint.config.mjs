import { createNestJSConfig } from '@repo/eslint-config/nestjs';

export default createNestJSConfig({
  project: './tsconfig.json',
  tsconfigRootDir: import.meta.dirname,
  customRules: {
    '@typescript-eslint/no-explicit-any': 'off',
  },
});