// tailwind config is required for editor support

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/templates/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
        kaisei: ["Kaisei Tokumin", "serif"],
        loveya: ["Love Ya Like A Sister", "Poppins", "sans-serif"],
        caveat: ["Caveat", "cursive"],
        muyao: ["Muyao-Softbrush", "Muyao", "cursive"],
        noto: ["Noto Sans S Chinese", "sans-serif"],
      },
      colors: {
        appblue: "var(--appblue)",
      },
      screens: {
        // 保留原有的 screen 断点
        customMobile: { max: "430px" },
        customDesktop: { min: "431px" },
        screenLargeDesktop: { min: "1921px" },
        screenDesktop: { max: "1400px" },
        screenTablet: { min: "1061px", max: "1400px" },
        screenLargeMobile: { min: "641px", max: "1060px" },
        screenMobile: { max: "640px" },
        // 添加新的断点
        sm: "26.938rem", // 431px
        md: "52.563rem", // 841px
        lg: "120.063rem", // 1921px
        mobile: "45rem", // 720px
        tablet: "60rem", // 960px
        desktop: "120rem", // 1920px
        narrow: "40rem", // 640px
        slim: "52.5rem", // 840px
        wide: "63.5rem", // 1016px
        broad: "87.5rem", // 1400px
      },
      keyframes: {
        shrinkHeight: {
          "0%": { height: "100vh" },
          "100%": { height: "0" },
        },
      },
      animation: {
        shrinkHeight: "shrinkHeight 1s ease-in-out",
      },
    },
  },
};

export default config;
