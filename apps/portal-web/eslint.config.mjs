import { createNextConfig } from '@repo/eslint-config/next';

// 使用共享配置，完全复制当前 portal-web 的功能
const sharedConfig = createNextConfig({
  project: './tsconfig.json',
  tsconfigRootDir: import.meta.dirname,
  enableA11y: true,
  enableImportOrder: true,
  customRules: {
    // 从当前配置复制的基础规则已在共享配置中包含
  },
});

// 添加 portal-web 特有的配置
const portalWebSpecificConfig = [
  {
    // 项目特定的导入限制规则 - SDK 限制
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    ignores: [
      'src/features/**/*.{js,jsx,ts,tsx}',
      'src/lib/sdk/**/*.{js,jsx,ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@haivivi/*-sdk-ts-fetch'],
              message: '@haivivi SDK 只能在 lib/sdk 或 features 目录下引入',
            },
            {
              group: ['@/lib/sdk', '@/lib/sdk/*'],
              message: 'SDK 只能在 features 目录下引入',
            },
            {
              group: ['../*'],
              message: 'Relative imports from parent directories are not allowed.',
            },
          ],
        },
      ],
    },
  },
  {
    // 特定文件类型规则 - JSX 增强
    files: ['**/*.tsx'],
    rules: {
      'react/jsx-key': 'error',
      'react/jsx-no-duplicate-props': 'error',
      'react/jsx-no-undef': 'error',
    },
  },
  {
    // 配置文件特殊规则 - 包含 tailwind.config.ts
    files: ['*.config.{js,ts,mjs}', 'tailwind.config.ts'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      'no-undef': 'off',
    },
  },
  {
    // 更新忽略模式，包含 tailwind.config.ts
    ignores: [
      'dist/',
      'node_modules/',
      '.next/',
      'out/',
      'coverage/',
      '.turbo/',
      '*.config.js',
      '*.config.ts',
      'tailwind.config.ts',
    ],
  },
];

export default [...sharedConfig, ...portalWebSpecificConfig];