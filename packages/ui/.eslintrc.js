/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  extends: ["@repo/eslint-config/react.js"],
  ignorePatterns: ["tailwind.config.ts"],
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
