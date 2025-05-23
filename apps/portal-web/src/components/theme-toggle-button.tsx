"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

function ThemeToggleButton(props: React.ComponentProps<typeof Button>) {
  const { className, ...rest } = props;
  const { theme, setTheme, resolvedTheme } = useTheme();

  useEffect(() => {
    if (theme) return;
    setTheme("system");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- should not depends on setTheme
  }, []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          {...rest}
          aria-label="Theme toggler"
          variant="outline"
          className={cn(
            "focus-visible:border-border size-12 rounded-full border bg-transparent shadow-none focus-visible:ring-0",
            className,
          )}
        >
          {resolvedTheme === "light" ? <Sun size={20} /> : <Moon size={20} />}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="z-[99] rounded-lg">
        <DropdownMenuCheckboxItem
          checked={theme === "light"}
          onClick={() => {
            setTheme("light");
          }}
        >
          亮色
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={theme === "dark"}
          onClick={() => {
            setTheme("dark");
          }}
        >
          暗色
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={theme === "system"}
          onClick={() => {
            setTheme("system");
          }}
        >
          系统
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { ThemeToggleButton };
