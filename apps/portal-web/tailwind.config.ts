// tailwind config is required for editor support
import sharedConfig from '@repo/tailwind-config';
import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';
import { themeConfig } from '@repo/ui/theme';

const myPlugin = plugin(function ({ addVariant, e }) {
  addVariant('svg-path', [
    // @ts-expect-error
    ({ modifySelectors, separator }: any) => {
      modifySelectors(({ className }: any) => {
        return `svg.${e(`svg-path${separator}${className}`)} *`;
      });
    },
  ]);
});

const config: Pick<
  Config,
  'content' | 'presets' | 'theme' | 'darkMode' | 'plugins'
> = {
  content: [
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  presets: [sharedConfig],
  theme: {
    extend: {
      ...themeConfig.theme.extend,
      fontSize: {
        xs: '11px',
        sm: '13px',
        base: '15px',
      },
    },
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '2rem',
        md: '3rem',
        lg: '4rem',
        xl: '5rem',
        '2xl': '6rem',
      },
    },
    fontFamily: {
      body: ['DM Sans', 'sans-serif'],
    },
  },
  darkMode: 'class',
  plugins: [
    myPlugin,
    plugin(function ({ addBase }) {
      addBase({
        ':root': themeConfig.cssVariables.light,
        '.dark': themeConfig.cssVariables.dark,
      });
    }),
  ],
};

export default config;
