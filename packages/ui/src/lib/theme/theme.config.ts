/* eslint-disable @typescript-eslint/no-unsafe-assignment -- 历史遗留问题 */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- 历史遗留问题 */
/* eslint-disable @typescript-eslint/no-unsafe-argument -- 历史遗留问题 */
import { getDaisyUIConfig } from "./daisyui.config";

// 从 daisyui 配置转换为 tailwind 主题配置
const convertDaisyUIConfig = () => {
  const daisyConfig = getDaisyUIConfig();
  const { light, dark } = daisyConfig.themes[0];

  // 辅助函数：将十六进制颜色转换为 RGB 值
  const getRgbValues = (hexColor: string) => {
    let hex = hexColor.replace("#", "");

    // 将 3 位颜色转换为 6 位
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((char) => char + char)
        .join("");
    }

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    return `${r} ${g} ${b}`;
  };

  // 构建颜色变量映射
  const lightVars = {
    "--color-primary": getRgbValues(light.primary),
    "--color-primary-content": getRgbValues(light["primary-content"]),
    "--color-secondary": getRgbValues(light.secondary),
    "--color-secondary-content": getRgbValues(light["secondary-content"]),
    "--color-info": getRgbValues(light.info),
    "--color-info-content": getRgbValues(light["info-content"]),
    "--color-success": getRgbValues(light.success),
    "--color-success-content": getRgbValues(light["success-content"]),
    "--color-warning": getRgbValues(light.warning),
    "--color-warning-content": getRgbValues(light["warning-content"]),
    "--color-error": getRgbValues(light.error),
    "--color-error-content": getRgbValues(light["error-content"]),
    "--color-base-100": getRgbValues(light["base-100"]),
    "--color-base-200": getRgbValues(light["base-200"]),
    "--color-base-300": getRgbValues(light["base-300"]),
    "--color-base-content": getRgbValues(light["base-content"]),
    // 其他 UI 相关变量
    "--rounded-box": light["--rounded-box"],
    "--rounded-btn": light["--rounded-btn"],
    "--padding-card": light["--padding-card"],
    "--main-content-background": light["--main-content-background"],
    "--leftmenu-background": light["--leftmenu-background"],
    "--topbar-background": light["--topbar-background"],
  };

  const darkVars = {
    "--color-primary": getRgbValues(dark.primary),
    "--color-primary-content": getRgbValues(dark["primary-content"]),
    "--color-secondary": getRgbValues(dark.secondary),
    "--color-secondary-content": getRgbValues(dark["secondary-content"]),
    "--color-info": getRgbValues(dark.info),
    "--color-info-content": getRgbValues(dark["info-content"]),
    "--color-success": getRgbValues(dark.success),
    "--color-success-content": getRgbValues(dark["success-content"]),
    "--color-warning": getRgbValues(dark.warning),
    "--color-warning-content": getRgbValues(dark["warning-content"]),
    "--color-error": getRgbValues(dark.error),
    "--color-error-content": getRgbValues(dark["error-content"]),
    "--color-base-100": getRgbValues(dark["base-100"]),
    "--color-base-200": getRgbValues(dark["base-200"]),
    "--color-base-300": getRgbValues(dark["base-300"]),
    "--color-base-content": getRgbValues(dark["base-content"]),
    // 其他 UI 相关变量
    "--rounded-box": dark["--rounded-box"],
    "--rounded-btn": dark["--rounded-btn"],
    "--main-content-background": dark["--main-content-background"],
    "--leftmenu-background": dark["--leftmenu-background"],
    "--topbar-background": dark["--topbar-background"],
  };

  return {
    // Tailwind 颜色配置
    theme: {
      extend: {
        colors: {
          primary: {
            DEFAULT: "rgb(var(--color-primary) / <alpha-value>)",
            content: "rgb(var(--color-primary-content) / <alpha-value>)",
          },
          secondary: {
            DEFAULT: "rgb(var(--color-secondary) / <alpha-value>)",
            content: "rgb(var(--color-secondary-content) / <alpha-value>)",
          },
          info: {
            DEFAULT: "rgb(var(--color-info) / <alpha-value>)",
            content: "rgb(var(--color-info-content) / <alpha-value>)",
          },
          success: {
            DEFAULT: "rgb(var(--color-success) / <alpha-value>)",
            content: "rgb(var(--color-success-content) / <alpha-value>)",
          },
          warning: {
            DEFAULT: "rgb(var(--color-warning) / <alpha-value>)",
            content: "rgb(var(--color-warning-content) / <alpha-value>)",
          },
          error: {
            DEFAULT: "rgb(var(--color-error) / <alpha-value>)",
            content: "rgb(var(--color-error-content) / <alpha-value>)",
          },
          base: {
            100: "rgb(var(--color-base-100) / <alpha-value>)",
            200: "rgb(var(--color-base-200) / <alpha-value>)",
            300: "rgb(var(--color-base-300) / <alpha-value>)",
            content: "rgb(var(--color-base-content) / <alpha-value>)",
          },
        },
      },
    },
    // CSS 变量配置
    cssVariables: {
      light: lightVars,
      dark: darkVars,
    },
  };
};

export const themeConfig = convertDaisyUIConfig();
