import { createReactConfig } from '@repo/eslint-config/react';

// admin-web 特定配置：基于原始 .eslintrc.yaml 配置
export default createReactConfig({
  project: './tsconfig.json',
  tsconfigRootDir: import.meta.dirname,
  enableA11y: false, // 原配置没有启用 A11y 检查
  enableImportOrder: true,
  customRules: {
    quotes: 'off',
    'max-len': ['warn', { 
      code: 120, 
      ignoreUrls: true, 
      ignoreStrings: true, 
      ignoreTemplateLiterals: true,
      ignoreRegExpLiterals: true,
      ignoreComments: true,
    }],
    
    // 基于原始配置的规则调整
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'off', // 原配置为 off
    'react-hooks/exhaustive-deps': 'off', // 原配置为 off
    
    // 关闭一些过于严格的规则，使其更接近原始配置
    '@typescript-eslint/no-unused-vars': 'off', // 原配置使用 unused-imports 插件处理
    'import/no-named-as-default': 'off', // 这个警告在原配置中没有
    'import/no-named-as-default-member': 'off',
    'prefer-const': 'off', // 关闭 prefer-const 规则
    'no-console': 'off', // 关闭 no-console 规则
    '@typescript-eslint/no-wrapper-object-types': 'off', // 关闭 wrapper object types 规则
    '@typescript-eslint/ban-ts-comment': 'off', // 允许 @ts-ignore 等注释
    '@typescript-eslint/no-unsafe-function-type': 'off', // 允许不安全的函数类型
    'no-extra-boolean-cast': 'off', // 允许多余的布尔转换，如 Boolean(value)
    '@typescript-eslint/no-namespace': 'off', // 允许使用 namespace
    'no-useless-catch': 'off', // 允许 catch 后直接 throw，如 catch(error) { throw error; }
    '@typescript-eslint/no-unnecessary-type-constraint': 'off', // 允许不必要的类型约束
    'no-case-declarations': 'off', // 允许在 case 语句中声明变量
    
    // 导入规则调整（基于原始配置）
    'import/order': [
      'error',
      {
        groups: [
          'builtin',
          'external',
          'internal',
          'sibling',
        ],
        pathGroups: [
          {
            pattern: 'src/**',
            group: 'internal',
            position: 'before',
          },
        ],
        pathGroupsExcludedImportTypes: ['builtin'],
        alphabetize: {
          order: 'asc',
          caseInsensitive: false,
        },
        'newlines-between': 'always-and-inside-groups',
      },
    ],
    
    // 外部依赖规则
    'import/no-extraneous-dependencies': [
      'error',
      {
        devDependencies: [
          '**/*.test.{ts,js}',
          '**/*.spec.{ts,js}',
          'scripts/**/*.{ts,js}',
          'test/**/*.{ts,js}',
          'src/setupTests.ts',
          '**/__tests__/**/*',
        ],
      },
    ],
  },
}).concat([
  // admin-web 特定的导入限制规则
  {
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    ignores: [
      'src/features/**/*.{js,jsx,ts,tsx}',
      'src/lib/sdk/**/*.{js,jsx,ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@haivivi/portal-sdk-ts-fetch',
              message: '@haivivi SDK 只能在 lib/sdk 或 features 目录下引入',
            },
          ],
          patterns: [
            {
              group: ['src/lib/sdk', 'src/lib/sdk/*'],
              message: 'SDK 只能在 features 目录下引入',
            },
          ],
        },
      ],
    },
  },
  // Mocks 目录规则
  {
    files: ['mocks/**/*.{ts,js}'],
    rules: {
      'import/no-extraneous-dependencies': 'off',
    },
  },
  // Story 文件规则
  {
    files: ['**/*.@(story|stories).*'],
    rules: {
      'import/no-anonymous-default-export': 'off',
    },
  },
  // 测试文件规则
  {
    files: [
      'setupTests.ts',
      '**/*.test.tsx',
      '**/*.test.ts',
      '**/*.@(story|stories).*',
    ],
    rules: {
      'import/no-extraneous-dependencies': 'off',
    },
  },
]);