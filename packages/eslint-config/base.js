/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  extends: [
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
    'prettier',
    'turbo',
  ],
  plugins: ['@typescript-eslint/eslint-plugin', "import", "unused-imports"],
  parser: '@typescript-eslint/parser',
  ignorePatterns: [
    '.*.js',
    '*.setup.js',
    '*.config.js',
    '.turbo/',
    'dist/',
    'coverage/',
    'node_modules/',
  ],
  rules: {
    "import/no-default-export": "off",
    "unused-imports/no-unused-imports": 1,
    // 配置 import/order 规则
    "import/order": [
      "error",
      {
        groups: [
          "builtin", // 内置模块，例如: fs, path
          "external", // 外部模块，例如: react, lodash
          "internal", // 内部模块，例如: utils, components
          "parent", // 父级目录模块，例如: ../module
          "sibling", // 同级目录模块，例如: ./module
          "index", // 当前目录下的 index 文件
        ],
        pathGroups: [
          {
            pattern: "react", // 特定模块可以单独分组，例如 React
            group: "external",
            position: "before",
          },
          {
            pattern: "src/**", // 自定义分组，例如 src 内部模块
            group: "internal",
            position: "after",
          },
        ],
        pathGroupsExcludedImportTypes: ["builtin"], // 排除内置模块
        "newlines-between": "always", // 导入组之间加空行
        alphabetize: {
          order: "asc", // 按字母顺序排序
          caseInsensitive: true, // 不区分大小写
        },
      },
    ],
  },
};
