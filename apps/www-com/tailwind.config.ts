// tailwind config is required for editor support

import sharedConfig from "@repo/tailwind-config";
import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config: Pick<Config, "content" | "presets" | "theme" | "plugins"> = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/templates/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  presets: [sharedConfig],
  theme: {
    screens: {
      mobile: "720px",
      tablet: "960px",
      desktop: "1920px",
      customMobile: { max: "430px" },
      customDesktop: { min: "431px" },
      screenLargeDesktop: { min: "1921px" },
      screenDesktop: { max: "1400px" },
      screenTablet: { min: "1061px", max: "1400px" },
      screenLargeMobile: { min: "641px", max: "1060px" },
      screenMobile: { max: "640px" },
      narrow: "640px",
      slim: "840px",
      wide: "1016px",
      broad: "1400px",
    },
    extend: {
      backgroundImage: {
        // "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        // "gradient-conic":
        //   "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      fontFamily: {
        poppins: ["Poppins"],
        sans: ["Poppins", ...defaultTheme.fontFamily.sans],
        kaisei: ["Kaisei Tokumin"],
        loveYa: ["Love Ya Like A Sister", "Poppins"],
        caveat: ["Caveat"],
        muyao: ["Muyao"],
        noto: ["Noto Sans S Chinese"],
      },
      colors: {
        appblue: "rgb(44,173,228)",
        "appblue-10": "rgb(44,173,228,0.1)",
      },
      keyframes: {
        shrinkHeight: {
          "0%": { height: "100vh" },
          "100%": { height: "0vh" },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};

export default config;
