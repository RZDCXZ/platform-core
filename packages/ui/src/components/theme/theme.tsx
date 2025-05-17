"use client";

import { forwardRef, useEffect, useRef, useState } from "react";

import { defaultTheme } from "../constants";
import { ThemeContext } from "./theme-context";
import { getThemeFromClosestAncestor } from "./utils";

import type { DataTheme, IComponentBaseProps } from "../types";
import type { HTMLAttributes, MutableRefObject, ReactElement } from "react";

export type ThemeProps = Omit<HTMLAttributes<HTMLDivElement>, "onChange"> &
  IComponentBaseProps & {
    onChange?: (theme: DataTheme) => void;
  };

const Theme = forwardRef<HTMLDivElement, ThemeProps>(
  (
    { children, dataTheme, onChange, className, ...props },
    ref,
  ): ReactElement => {
    // Either use provided ref or create a new ref
    const themeRef = useRef<HTMLDivElement>(
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 模板遗留问题，暂时忽略
      (ref as MutableRefObject<HTMLDivElement>)?.current,
    );

    const closestAncestorTheme = getThemeFromClosestAncestor(themeRef);

    // If no theme is provided, use the closest ancestor theme, if no ancestor theme, fallback to default theme (defined in constants)
    const [theme, setTheme] = useState<DataTheme>(
      dataTheme || closestAncestorTheme || defaultTheme,
    );

    // eslint-disable-next-line @typescript-eslint/no-shadow -- 模板遗留问题，暂时忽略
    const handleThemeChange = (theme: DataTheme) => {
      //  Fire custom onChange, if provided. Ie, user provided function to store theme in session/local storage
      onChange && onChange(theme);
      // Update state/context
      setTheme(theme);
    };

    // Properly handle changes to theme prop on a Theme component
    useEffect(() => {
      if (dataTheme !== theme) {
        dataTheme && handleThemeChange(dataTheme);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps -- 模板遗留问题，暂时忽略
    }, [dataTheme]);

    return (
      <ThemeContext.Provider
        value={{
          theme,
          setTheme: handleThemeChange,
        }}
      >
        <div {...props} className={className} data-theme={theme} ref={themeRef}>
          {children}
        </div>
      </ThemeContext.Provider>
    );
  },
);

Theme.displayName = "Theme";

export default Theme;
