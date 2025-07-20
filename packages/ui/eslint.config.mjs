import { createReactConfig } from '@repo/eslint-config/react';

export default createReactConfig({
  project: './tsconfig.json',
  tsconfigRootDir: import.meta.dirname,
  enableA11y: false, // 关闭 A11y 检查
  enableImportOrder: true,
  customRules: {
    '@typescript-eslint/no-unused-vars': 'off',
    'react-hooks/rules-of-hooks': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    'import/order': [
      'error',
      {
        groups: [
          'builtin',
          'external',
          'internal',
          ['parent', 'sibling', 'index'],
          'object',
          'type',
        ],
        pathGroups: [
          {
            pattern: '@/**',
            group: 'internal',
            position: 'after',
          },
        ],
        pathGroupsExcludedImportTypes: ['builtin'],
        alphabetize: {
          order: 'asc',
          caseInsensitive: true,
        },
        'newlines-between': 'ignore', // 忽略导入组之间的空行要求
      },
    ],
  },
}).concat([
  {
    // Storybook 文件特殊处理
    files: ['.storybook/**/*'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  {
    // 忽略 Storybook 相关目录和文件（基于原始配置）
    ignores: [
      '.storybook/',
      'storybook-static/',
      '**/*.stories.tsx', // 原始配置忽略所有 stories 文件
      'vitest.config.ts',
      'tailwind.config.ts',
    ],
  },
]);