const { resolve } = require("node:path");
const project = resolve(process.cwd(), "tsconfig.json");

/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  plugins: ["@typescript-eslint/eslint-plugin", "unicorn"],
  extends: [
    // "plugin:tailwindcss/recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:import/recommended",
    "plugin:@eslint-community/eslint-comments/recommended",
    ...[
      "@vercel/style-guide/eslint/typescript",
      "@vercel/style-guide/eslint/react",
      "@vercel/style-guide/eslint/next",
    ].map(require.resolve),
    "plugin:prettier/recommended",
    "prettier",
  ],
  parser: "@typescript-eslint/parser",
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
  globals: {
    React: true,
    JSX: true,
  },
  env: {
    node: true,
    browser: true,
  },
  settings: {
    react: {
      version: "detect", // 自动从 package.json 中读取 React 版本
    },
  },
  ignorePatterns: [".*.js", "node_modules/", "dist/"],
  overrides: [{ files: ["*.js?(x)", "*.ts?(x)"] }],
  rules: {
    "react/button-has-type": "off", // taiwind 中对于 button 的 type 有特殊样式，不需要强制指定
    "react/prop-types": "off", // 禁用 prop-types 检查，因为我们使用 TypeScript 进行类型检查
    "tailwindcss/classnames-order": "warn", // tailwindcss 规则，检查 classnames 顺序
    "tailwindcss/no-custom-classname": "off", // tailwindcss 规则，允许自定义类名
    "import/default": "off", // import 规则，允许默认导入
    "no-console": ["warn", { allow: ["warn", "error"] }], // 禁用 console.log，允许 console.warn 和 console.error
    "unicorn/filename-case": ["error", { case: "kebabCase" }], // unicorn 规则，要求文件名为 kebab-case
    "@eslint-community/eslint-comments/require-description": "error", // eslint-comments 规则，要求注释有描述
    "@eslint-community/eslint-comments/disable-enable-pair": "off", // eslint-comments 规则，允许 disable-enable 注释不成对
    "@typescript-eslint/naming-convention": "off", // 禁用 TypeScript 命名约定规则
    quotes: ["error", "double", { avoidEscape: true }], // 强制使用双引号
    semi: ["error", "always"], // 强制使用分号
    "object-curly-newline": ["error", { multiline: true, consistent: true }], // 对象大括号换行规则
    "object-property-newline": [
      "error",
      { allowMultiplePropertiesPerLine: true },
    ], // 对象属性换行规则
    "key-spacing": ["error", { beforeColon: false, afterColon: true }], // 对象属性冒号前后空格
    "arrow-body-style": ["error", "as-needed"], // 箭头函数体风格
    "tsdoc/syntax": "off", // 禁用 tsdoc 语法检查
    "@typescript-eslint/explicit-function-return-type": "off", // 禁用函数返回类型检查
    "@typescript-eslint/prefer-nullish-coalescing": "off", // 禁用 nullish 合并运算符
    "@typescript-eslint/restrict-template-expressions": "off", // 禁用模板字符串表达式限制
    "@typescript-eslint/no-misused-promises": "off", // 禁用错误使用 Promise
    "jsx-a11y/click-events-have-key-events": "off", // 禁用点击事件必须有键盘事件
    "jsx-a11y/no-static-element-interactions": "off", // 禁用静态元素交互
    "@typescript-eslint/use-unknown-in-catch-callback-variable": "off", // 禁用在 catch 中使用 unknown
    "tailwindcss/classnames-order": "off", // 禁用 tailwindcss 类名顺序检查
    "@typescript-eslint/dot-notation": "off", // TypeScript 规则，要求使用点号表示法
    "@typescript-eslint/no-empty-function": "off", // 禁用空函数
    "@typescript-eslint/no-unused-expressions": "off", // 禁用未使用的表达式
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
