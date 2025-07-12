/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: ['@repo/eslint-config/nest.js'],
  parserOptions: {
    project: 'tsconfig.json',
    tsconfigRootDir: __dirname,
  },
  ignorePatterns: ['migrate-mongo-config.js', 'bin/generate-swagger.js', 'openapi-ts.config.ts', 'migrations/*.js'],
};
