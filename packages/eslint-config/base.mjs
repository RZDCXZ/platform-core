import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({
  baseDirectory: process.cwd(),
});

/**
 * 创建基础的 ESLint 规则配置
 * @returns {Object} 基础规则对象
 */
export function createBaseRules() {
  return {
    // 导入规则
    'import/default': 'off',
    
    // 控制台规则
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    
    // 文件命名规则
    'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    
    // ESLint 注释规则
    '@eslint-community/eslint-comments/require-description': 'error',
    '@eslint-community/eslint-comments/disable-enable-pair': 'off',
    
    // 字符串引号规则
    quotes: ['error', 'double', { avoidEscape: true }],
    
    // 分号规则
    semi: ['error', 'always'],
    
    // 最大行长度规则
    'max-len': [
      'warn',
      {
        code: 120,
        ignoreUrls: true,
        ignoreStrings: true,
        ignoreTemplateLiterals: true,
        ignoreRegExpLiterals: true,
        ignoreComments: true,
        // 忽略 export const/let 声明以 = 结尾（Prettier 格式化后的多行赋值）
        // 忽略构造函数参数（包含 private/public/protected readonly 的行，且以逗号结尾）
        ignorePattern: '^\\s*export\\s+(const|let)\\s+.*=\\s*$|^\\s*(private|public|protected)\\s+(readonly\\s+)?\\w+.*:.*,$',
      },
    ],
    
    // 对象格式规则
    'key-spacing': ['error', { beforeColon: false, afterColon: true }],
    
    // 空行和格式规则
    'no-multiple-empty-lines': ['error', { max: 1, maxEOF: 1, maxBOF: 0 }],
    'eol-last': ['error', 'always'],
    'no-trailing-spaces': 'error',
  };
}

/**
 * 创建基础的导入顺序规则
 * @returns {Object} 导入顺序规则配置
 */
export function createImportOrderRules() {
  return {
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
  };
}

/**
 * 创建基础的导入相关配置（用于 FlatCompat）
 * @param {string} project - TypeScript 项目路径
 * @returns {Array} 导入配置数组
 */
export function createImportConfig(project = './tsconfig.json') {
  return compat.config({
    extends: ['plugin:import/recommended', 'plugin:import/typescript'],
    settings: {
      'import/resolver': {
        typescript: {
          project,
        },
        node: {
          extensions: ['.mjs', '.js', '.jsx', '.ts', '.tsx'],
        },
      },
    },
  });
}

/**
 * 创建 ESLint Comments 插件配置
 * @returns {Array} ESLint Comments 配置数组
 */
export function createEslintCommentsConfig() {
  return compat.config({
    extends: ['plugin:@eslint-community/eslint-comments/recommended'],
  });
}

/**
 * 创建忽略配置
 * @param {Array} additionalIgnores - 额外的忽略模式
 * @returns {Object} 忽略配置对象
 */
export function createIgnoreConfig(additionalIgnores = []) {
  return {
    ignores: [
      'dist/',
      'node_modules/',
      'coverage/',
      '.turbo/',
      '*.config.js',
      '*.config.ts',
      '.*.js',
      '*.setup.js',
      '.husky/',
      ...additionalIgnores,
    ],
  };
}