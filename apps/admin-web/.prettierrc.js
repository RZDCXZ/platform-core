module.exports = {
  ...require("@repo/eslint-config/prettier-base.js"),
  // Admin-web 特殊设置：120 宽度 + 单引号
  arrowParens: "always",
  endOfLine: "auto",
  importOrder: ["<BUILTIN_MODULES>", "", "<THIRD_PARTY_MODULES>", "", "^src/(.*)$", "", "^[./]"],
  importOrderParserPlugins: ["jsx", "typescript", "decorators-legacy"],
  importOrderSeparation: true,
  plugins: [require.resolve("@ianvs/prettier-plugin-sort-imports")],
  printWidth: 120,
  quoteProps: "consistent",
  trailingComma: "es5",
};
