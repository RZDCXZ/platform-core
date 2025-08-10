import js from '@eslint/js';
import { configs as tsConfigs, parser as tsParser, plugin as tsPlugin } from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({
  baseDirectory: process.cwd(),
});

/**
 * 创建 Next.js 项目的 ESLint v9 Flat Config
 * @param {Object} options - 配置选项
 * @param {string} options.project - TypeScript 项目路径，默认为 './tsconfig.json'
 * @param {boolean} options.enableA11y - 是否启用可访问性检查，默认为 true
 * @param {boolean} options.enableImportOrder - 是否启用导入顺序检查，默认为 true
 * @param {Object} options.customRules - 自定义规则覆盖
 * @returns {Array} ESLint Flat Config 数组
 */
export function createNextConfig(options = {}) {
  const {
    project = './tsconfig.json',
    tsconfigRootDir = process.cwd(),
    enableA11y = true,
    enableImportOrder = true,
    customRules = {},
  } = options;

  // 使用 FlatCompat 包装不兼容的插件
  const importConfig = compat.config({
    extends: ['plugin:import/recommended', 'plugin:import/typescript'],
    settings: {
      'import/resolver': {
        typescript: {
          project,
        },
      },
    },
  });

  const nextConfig = compat.config({
    extends: ['plugin:@next/next/recommended'],
  });

  const a11yConfig = enableA11y ? compat.config({
    extends: ['plugin:jsx-a11y/recommended'],
  }) : [];

  const baseConfig = {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
        ecmaVersion: 2022,
        sourceType: 'module',
        project,
        tsconfigRootDir,
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        React: 'readonly',
        JSX: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      'react': react,
      'react-hooks': reactHooks,
      'unicorn': unicorn,
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      // React 规则
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',
      'react/prop-types': 'off', // 使用 TypeScript 进行类型检查
      'react/button-has-type': 'off', // Tailwind 中对于 button 的 type 有特殊样式
      
      // React Hooks 规则
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      
      // TypeScript 规则调整
      '@typescript-eslint/no-unused-vars': [
        'warn', 
        { 
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_|error'
        }
      ],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/naming-convention': 'off',
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      '@typescript-eslint/no-misused-promises': 'off',
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'off',
      '@typescript-eslint/dot-notation': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      
      // 基础规则
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      
      // 文件命名规则
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
      
      // 空行和格式规则
      'no-multiple-empty-lines': ['error', { max: 1, maxEOF: 1, maxBOF: 0 }],
      'eol-last': ['error', 'always'],
      'no-trailing-spaces': 'error',
      
      // 可访问性规则调整
      'jsx-a11y/click-events-have-key-events': 'off',
      'jsx-a11y/no-static-element-interactions': 'off',
      
      // 导入顺序规则
      ...(enableImportOrder ? {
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
            'newlines-between': 'always',
          },
        ],
      } : {}),
      
      // 自定义规则覆盖
      ...customRules,
    },
  };

  const configFileRules = {
    // 配置文件规则放松
    files: ['*.config.{js,ts,mjs}', 'tailwind.config.ts', 'next.config.{js,ts,mjs}'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      'no-undef': 'off',
    },
  };

  const ignoreConfig = {
    // 忽略模式
    ignores: [
      'dist/',
      'node_modules/',
      '.next/',
      'out/',
      'coverage/',
      '.turbo/',
      '*.config.js',
      '*.config.ts',
    ],
  };

  return [
    js.configs.recommended,
    ...tsConfigs.recommended,
    ...importConfig,
    ...nextConfig,
    ...a11yConfig,
    baseConfig,
    configFileRules,
    ignoreConfig,
  ];
}

// 默认配置导出
export default createNextConfig();