"use client";

import { createContext } from "react";

import type { DataTheme } from "../types";

export interface IThemeContext {
  theme: DataTheme;
  setTheme: (theme: DataTheme) => void;
}

export const ThemeContext = createContext<IThemeContext>({
  theme: "light",
  // eslint-disable-next-line @typescript-eslint/no-empty-function -- 模板遗留问题，暂时忽略
  setTheme: () => {},
});
