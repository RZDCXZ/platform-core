const { resolve } = require("node:path");

const project = resolve(process.cwd(), "tsconfig.json");

/*
 * This is a custom ESLint configuration for use with
 * Next.js apps.
 *
 * This config extends the Vercel Engineering Style Guide.
 * For more information, see https://github.com/vercel/style-guide
 *
 */
/** @type {import("eslint").Linter.Config} */
module.exports = {
  plugins: ["unused-imports"],
  extends: [
    ...[
      "@vercel/style-guide/eslint/node",
      "@vercel/style-guide/eslint/typescript",
      "@vercel/style-guide/eslint/browser",
      "@vercel/style-guide/eslint/react",
      "@vercel/style-guide/eslint/next",
    ].map(require.resolve),
    "plugin:prettier/recommended",
    "turbo",
  ],
  parserOptions: {
    project,
  },
  globals: {
    React: true,
    JSX: true,
  },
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
  ignorePatterns: ["node_modules/", "dist/", "lib", "**/*.stories.tsx"],
  // add rules configurations here
  rules: {
    "import/no-default-export": "off",
    "unused-imports/no-unused-imports": 1,
    "react/button-has-type": "off", // taiwind 中对于 button 的 type 有特殊样式，不需要强制指定
    "@typescript-eslint/naming-convention": "off",
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/no-redundant-type-constituents": "off",
    "@typescript-eslint/no-misused-promises": "off",
    "jsx-a11y/click-events-have-key-events": "off",
    "jsx-a11y/no-static-element-interactions": "off",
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
