// tailwind config is required for editor support

import type { Config } from "tailwindcss";

const config: Pick<Config, "content" | "presets" | "theme" | "plugins"> = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/templates/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      customMobile: { max: "430px" },
      customDesktop: { min: "431px" },
      screenLargeDesktop: { min: "1921px" },
      screenDesktop: { max: "1400px" },
      screenTablet: { min: "1061px", max: "1400px" },
      screenLargeMobile: { min: "641px", max: "1060px" },
      screenMobile: { max: "640px" },
    },
  },
};

export default config;