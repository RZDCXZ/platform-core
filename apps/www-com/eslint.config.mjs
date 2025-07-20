import { createNextConfig } from '@repo/eslint-config/next';

// www-com 特定配置：基于原始 .eslintrc.js 配置
const sharedConfig = createNextConfig({
  project: './tsconfig.json',
  tsconfigRootDir: import.meta.dirname,
  enableA11y: true,
  enableImportOrder: true,
  customRules: {
    // 基于原始配置的规则调整
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-unsafe-member-access': 'off',
    '@typescript-eslint/no-unsafe-assignment': 'off',
    'tailwindcss/enforces-negative-arbitrary-values': 'off',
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
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_', // 忽略以下划线开头的变量
        caughtErrorsIgnorePattern: '^_|error|err'
      }
    ],
  },
});

const wwwComSpecificConfig = [
  {
    // 自定义忽略模式（基于原始配置）
    files: ['**/*.{js,jsx,ts,tsx}'],
    ignores: [
      'tailwind.config.ts',
      'src/locales/**/*.ts',
    ],
  },
];

export default [...sharedConfig, ...wwwComSpecificConfig];