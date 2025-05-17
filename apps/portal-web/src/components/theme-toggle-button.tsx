"use client";

import { Button } from "@repo/ui/button";
import { Moon, Sun } from "@repo/ui/icons";

import { useGlobalContext } from "@/contexts/global";

import type { ButtonProps } from "@repo/ui/button";

function ThemeToggleButton(props: ButtonProps) {
  const { state, changeThemeMode } = useGlobalContext();

  return (
    <Button
      {...props}
      aria-label="Theme toggler"
      onClick={() => {
        changeThemeMode(state.theme.mode === "dark" ? "light" : "dark");
      }}
    >
      {state.theme.mode === "dark" && <Sun size={20} />}
      {state.theme.mode === "light" && <Moon size={20} />}
    </Button>
  );
}

export { ThemeToggleButton };
