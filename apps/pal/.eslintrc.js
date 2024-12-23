/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: ['@repo/eslint-config/nest.js'],
  parserOptions: {
    project: 'tsconfig.json',
    tsconfigRootDir: __dirname,
    sourceType: 'module',
  },
  ignorePatterns: ['migrate-mongo-config.js', 'bin/generate-swagger.js', 'bin/cron-hourly.js', 'openapi-ts.config.ts'],
  rules: {
    "turbo/no-undeclared-env-vars": "off",
  }
};
