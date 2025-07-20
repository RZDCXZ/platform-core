import js from '@eslint/js';
import { configs as tsConfigs, parser as tsParser, plugin as tsPlugin } from 'typescript-eslint';
import globals from 'globals';

/**
 * 创建库项目的 ESLint v9 Flat Config
 * @param {Object} options - 配置选项
 * @param {string} options.project - TypeScript 项目路径，默认为 './tsconfig.json'
 * @param {Object} options.customRules - 自定义规则覆盖
 * @returns {Array} ESLint Flat Config 数组
 */
export function createLibraryConfig(options = {}) {
  const {
    project = './tsconfig.json',
    customRules = {},
  } = options;

  const baseConfig = {
    files: ['**/*.{js,ts}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
        project,
        tsconfigRootDir: process.cwd(),
      },
      globals: {
        ...globals.node,
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    rules: {
      // 库项目特定规则（更严格）
      '@typescript-eslint/no-unused-vars': [
        'error', 
        { 
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_|error'
        }
      ],
      '@typescript-eslint/explicit-function-return-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/naming-convention': 'off',
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      '@typescript-eslint/no-misused-promises': 'off',
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'off',
      '@typescript-eslint/dot-notation': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      
      // 基础规则
      'no-console': 'warn',
      'prefer-const': 'error',
      
      // 空行和格式规则
      'no-multiple-empty-lines': ['error', { max: 1, maxEOF: 1, maxBOF: 0 }],
      'eol-last': ['error', 'always'],
      'no-trailing-spaces': 'error',
      
      // 自定义规则覆盖
      ...customRules,
    },
  };

  const testConfig = {
    // 测试文件规则
    files: ['**/*.spec.ts', '**/*.test.ts', '**/test/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      'no-console': 'off',
    },
  };

  const configFileRules = {
    // 配置文件规则放松
    files: ['*.config.{js,ts}', 'rollup.config.{js,ts}', 'vite.config.{js,ts}'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      'no-undef': 'off',
    },
  };

  const ignoreConfig = {
    // 忽略模式
    ignores: [
      'dist/',
      'lib/',
      'node_modules/',
      'coverage/',
      '.turbo/',
      '*.config.js',
      '*.config.ts',
    ],
  };

  return [
    js.configs.recommended,
    ...tsConfigs.recommended,
    baseConfig,
    testConfig,
    configFileRules,
    ignoreConfig,
  ];
}

// 默认配置导出
export default createLibraryConfig();
