import sharedConfig from '@repo/tailwind-config';
import daisyuiPlugin from 'daisyui';
import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

import { getDaisyUIConfig } from './src/lib/theme';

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
  'prefix' | 'presets' | 'content' | 'plugins' | 'darkMode' | 'daisyui'
> = {
  content: [
    './src/**/*.tsx',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './.storybook/**/*.{js,jsx,ts,tsx,mdx}',
  ],
  prefix: 'ui-',
  presets: [sharedConfig],
  plugins: [daisyuiPlugin, myPlugin],
  darkMode: 'class',
  daisyui: getDaisyUIConfig(),
};

export default config;
