/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  extends: ["@repo/eslint-config/react-internal.js"],
  parserOptions: {
    project: "./tsconfig.lint.json",
    tsconfigRootDir: __dirname,
  },
  ignorePatterns: ["vitest.config.ts", "tailwind.config.ts", "storybook-static", "**/*.stories.tsx", ".storybook"],
  overrides: [
    {
      files: ["src/**/*.{js,jsx,ts,tsx}"],
      excludedFiles: [],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["src/*"],
                message: "Absolute path imports are not allowed",
              },
            ],
          },
        ],
      },
    },
  ],
};
