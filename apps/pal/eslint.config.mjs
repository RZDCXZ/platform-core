import { createNestJSConfig } from '@repo/eslint-config/nestjs';

// pal 特定配置：基于原始 .eslintrc.js 配置
export default createNestJSConfig({
  project: './tsconfig.json',
  tsconfigRootDir: import.meta.dirname,
  customRules: {
    // 基于原始配置的规则调整
    '@typescript-eslint/no-explicit-any': 'off',
    'no-case-declarations': 'off',
    'no-fallthrough': 'off',
    'no-prototype-builtins': 'off',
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
}).concat([
  {
    // 自定义忽略模式（基于原始配置）
    ignores: [
      'migrate-mongo-config.js',
      'bin/generate-swagger.js',
      'openapi-ts.config.ts',
      'migrations/*.js',
    ],
  },
]);