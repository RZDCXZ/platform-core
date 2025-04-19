"use client";

import { useEffect, useMemo } from "react";

import { useTheme } from "@repo/ui/themes";

import { createHookedContext } from "@/hooks/create-hooked-context";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getDynamicColors } from "@/lib/theme";
import type { IGlobalState } from "@/types/global";

const defaultState: IGlobalState = {
  theme: {
    mode: "light",
    primary: "default",
  },
};

export const useHook = () => {
  const { setTheme } = useTheme();

  const [state, setState] = useLocalStorage<IGlobalState>(
    "__HAIVIVI_PORTAL__GLOBAL__STORE__",
    defaultState,
  );

  const updateState = (changes: Partial<IGlobalState>) => {
    setState((_state) => {
      return { ..._state, ...changes };
    });
  };

  const isDark = useMemo(() => state.theme.mode === "dark", [state.theme.mode]);

  const htmlRef = useMemo(() => {
    return typeof window !== "undefined" && document.querySelector("html");
  }, []);

  const primaryColor = useMemo(
    () => getDynamicColors[state.theme.primary],
    [state.theme.primary],
  );

  useEffect(() => {
    setTheme(state.theme.mode);
    if (htmlRef) {
      if (state.theme.mode === "dark") {
        htmlRef.classList.add("dark");
      } else {
        htmlRef.classList.remove("dark");
      }
    }
  }, [state.theme.mode, htmlRef, setTheme]);

  // useLayoutEffect(() => {
  //     domHelper.changePrimaryColor(state.theme.primary);
  // }, [state.theme.primary]);

  const changeThemeMode = (themeMode: IGlobalState["theme"]["mode"]) => {
    updateState({
      theme: {
        ...state.theme,
        mode: themeMode,
      },
    });
  };

  return {
    state,
    isDark,
    primaryColor,
    changeThemeMode,
  };
};

const [useGlobalContext, GlobalContextProvider] = createHookedContext(useHook);

export { useGlobalContext, GlobalContextProvider };
