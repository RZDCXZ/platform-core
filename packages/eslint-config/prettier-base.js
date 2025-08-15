/** @type {import("prettier").Config} */
module.exports = {
  plugins: ["prettier-plugin-tailwindcss"],
  // 是否使用单引号，false 表示使用双引号
  singleQuote: false,

  // 是否每行语句结尾加分号
  semi: true,

  // 缩进使用的空格数
  tabWidth: 2,

  // 是否使用 tab 缩进（false 表示使用空格）
  useTabs: false,

  // 每行最大字符数
  printWidth: 80,

  // 尾随逗号：在对象、数组、函数参数中是否保留最后一个逗号
  trailingComma: "all", // 可选值："none"、"es5"、"all"

  // 对象大括号是否添加空格，如 { foo: bar } vs {foo: bar}
  bracketSpacing: true,

  // 行尾换行符统一为 LF（Unix 风格）
  endOfLine: "lf",
};
