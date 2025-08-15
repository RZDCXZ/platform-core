import js from '@eslint/js';
import { configs as tsConfigs, parser as tsParser, plugin as tsPlugin } from 'typescript-eslint';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import { 
  createBaseRules, 
  createImportOrderRules, 
  createImportConfig, 
  createEslintCommentsConfig, 
  createIgnoreConfig 
} from './base.mjs';

/**
 * 创建 NestJS 项目的 ESLint v9 Flat Config
 * @param {Object} options - 配置选项
 * @param {string} options.project - TypeScript 项目路径，默认为 './tsconfig.json'
 * @param {Object} options.customRules - 自定义规则覆盖
 * @returns {Array} ESLint Flat Config 数组
 */
export function createNestJSConfig(options = {}) {
  const {
    project = './tsconfig.json',
    tsconfigRootDir = process.cwd(),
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
        tsconfigRootDir,
      },
      globals: {
        ...globals.node,
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      'unicorn': unicorn,
    },
    rules: {
      // 基础规则（从 base.mjs 导入）
      ...createBaseRules(),
      ...createImportOrderRules(),
      
      // NestJS 特定规则
      '@typescript-eslint/no-unused-vars': [
        'warn', 
        { 
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_|error'
        }
      ],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/interface-name-prefix': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/naming-convention': 'off',
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      '@typescript-eslint/no-misused-promises': 'off',
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'off',
      '@typescript-eslint/dot-notation': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      
      // 额外规则
      'prefer-const': 'error',
      
      // 自定义规则覆盖
      ...customRules,
    },
  };

  const testConfig = {
    // 测试文件规则
    files: ['**/*.spec.ts', '**/*.test.ts', '**/test/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'no-console': 'off',
    },
  };

  const configFileRules = {
    // 配置文件规则放松
    files: ['*.config.{js,ts}', 'webpack.config.{js,ts}'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      'no-undef': 'off',
    },
  };

  const ignoreConfig = createIgnoreConfig();

  return [
    js.configs.recommended,
    ...tsConfigs.recommended,
    ...createImportConfig(project),
    ...createEslintCommentsConfig(),
    baseConfig,
    testConfig,
    configFileRules,
    ignoreConfig,
  ];
}

// 默认配置导出
export default createNestJSConfig();
