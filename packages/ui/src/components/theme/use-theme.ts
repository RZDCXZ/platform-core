"use client";

import { useContext, useEffect } from "react";

import { ThemeContext } from "./theme-context";

import type { DataTheme } from "../types";

export const useTheme = (value?: DataTheme) => {
  const { theme, setTheme } = useContext(ThemeContext);

  useEffect(() => {
    if (value && theme !== value) {
      setTheme(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 模板遗留问题，暂时忽略
  }, [value]);

  return {
    theme,
    setTheme,
  };
};
