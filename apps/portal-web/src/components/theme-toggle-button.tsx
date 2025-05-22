"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

function ThemeToggleButton(props: React.ComponentProps<typeof Button>) {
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
      className="size-8"
    >
      {theme === "dark" && <Sun size={20} />}
      {theme === "light" && <Moon size={20} />}
    </Button>
  );
}

export { ThemeToggleButton };
