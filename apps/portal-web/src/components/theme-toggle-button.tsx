"use client";

// eslint-disable-next-line import/order -- disable import/order rule for this file

import { Moon, Sun } from "@repo/ui/icons";
import { useTheme } from "next-themes";

import { Button, type ButtonProps } from "@/components/ui/button";

function ThemeToggleButton(props: ButtonProps) {
  const { theme, setTheme } = useTheme();
  const handleChangeTheme = () => {
    if (theme === "dark") {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  };
  return (
    <Button
      {...props}
      aria-label="Theme toggler"
      variant="ghost"
      onClick={handleChangeTheme}
    >
      {theme === "dark" && <Sun size={20} />}
      {theme === "light" && <Moon size={20} />}
    </Button>
  );
}

export { ThemeToggleButton };
