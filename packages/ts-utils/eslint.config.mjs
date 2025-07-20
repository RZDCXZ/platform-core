import { createLibraryConfig } from '@repo/eslint-config/library';

export default createLibraryConfig({
  project: './tsconfig.json',
  tsconfigRootDir: import.meta.dirname,
  customRules: {
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
  },
});