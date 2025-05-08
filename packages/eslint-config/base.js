const { resolve } = require("node:path");
const project = resolve(process.cwd(), "tsconfig.json");

/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  extends: [
    "plugin:@typescript-eslint/recommended",
    "plugin:import/recommended",
    "plugin:import/typescript",
    "plugin:prettier/recommended",
    "prettier",
    "plugin:@eslint-community/eslint-comments/recommended",
  ],
  plugins: ["@typescript-eslint/eslint-plugin", "import", "unicorn"],
  parser: "@typescript-eslint/parser",
  ignorePatterns: [
    ".*.js",
    "*.setup.js",
    "*.config.js",
    ".turbo/",
    "dist/",
    "coverage/",
    "node_modules/",
    ".husky/",
  ],
  settings: {
    "import/resolver": {
      typescript: {
        project,
      },
      node: {
        extensions: [".mjs", ".js", ".jsx", ".ts", ".tsx"],
      },
    },
  },
  rules: {
    "import/default": "off", // import 规则，允许默认导入
    "no-console": ["warn", { allow: ["warn", "error"] }], // 禁用 console.log，允许 console.warn 和 console.error
    "unicorn/filename-case": ["error", { case: "kebabCase" }], // unicorn 规则，要求文件名为 kebab-case
    "@eslint-community/eslint-comments/require-description": "error", // eslint-comments 规则，要求注释有描述
    "@eslint-community/eslint-comments/disable-enable-pair": "off", // eslint-comments 规则，允许 disable-enable 注释不成对
    quotes: ["error", "double", { avoidEscape: true }],
    semi: ["error", "always"],
    "object-curly-newline": ["error", { multiline: true, consistent: true }], // 对象大括号换行规则
    "object-property-newline": "off", // 对象属性换行规则
    "object-property-newline": [
      "error",
      { allowMultiplePropertiesPerLine: false },
    ],
    "key-spacing": ["error", { beforeColon: false, afterColon: true }],
    "arrow-body-style": ["error", "as-needed"],
    // 导入顺序规则
    "import/order": [
      "error",
      {
        groups: [
          "builtin",
          "external",
          "internal",
          ["parent", "sibling", "index"],
          "object",
          "type",
        ],
        pathGroups: [
          {
            pattern: "@/**",
            group: "internal",
            position: "after",
          },
        ],
        pathGroupsExcludedImportTypes: ["builtin"],
        alphabetize: {
          order: "asc",
          caseInsensitive: true,
        },
        "newlines-between": "always",
      },
    ],
  },
};
