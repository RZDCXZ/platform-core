/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: ["@repo/eslint-config/next.js"],
  ignorePatterns: ["tailwind.config.ts"],
  parserOptions: {
    project: "./tsconfig.json",
    tsconfigRootDir: __dirname,
  },
  overrides: [
    {
      files: ["src/**/*.{js,jsx,ts,tsx}"],
      excludedFiles: [
        "src/features/**/*.{js,jsx,ts,tsx}",
        "src/lib/sdk/**/*.{js,jsx,ts,tsx}",
      ],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["@haivivi/*-sdk-ts-fetch"],
                message: "@haivivi SDK 只能在 lib/sdk 或 features 目录下引入",
              },
              {
                group: ["@/lib/sdk", "@/lib/sdk/*"],
                message: "SDK 只能在 features 目录下引入",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["src/**/*.{js,jsx,ts,tsx}"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["../*"],
                message:
                  "Relative imports from parent directories are not allowed.",
              },
            ],
          },
        ],
      },
    },
  ],
};
