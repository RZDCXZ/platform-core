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
      className="flex h-8 w-8 items-center justify-center"
      onClick={handleChangeTheme}
    >
      {theme === "dark" && <Sun className="h-5 w-5" />}
      {theme === "light" && <Moon className="h-5 w-5" />}
    </Button>
  );
}

export { ThemeToggleButton };
