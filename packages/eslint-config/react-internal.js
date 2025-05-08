/**
 * This is a custom ESLint configuration for use with
 * internal (bundled by their consumer) libraries
 * that utilize React.
 *
 * This config extends the Vercel Engineering Style Guide.
 * For more information, see https://github.com/vercel/style-guide
 *
 * @type {import("eslint").Linter.Config}
 */
module.exports = {
  plugins: ["tailwindcss", "react", "react-hooks"],
  extends: [
    "./base.js",
    "plugin:tailwindcss/recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
  ],
  globals: {
    React: true,
    JSX: true,
  },
  env: {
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
    "tailwindcss/no-custom-classname": "off", // tailwindcss 规则，允许自定义类名
    "tailwindcss/classnames-order": "off", // 禁用 tailwindcss 类名顺序检查
  },
};
