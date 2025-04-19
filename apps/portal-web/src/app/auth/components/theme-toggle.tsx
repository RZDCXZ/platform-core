import { ThemeToggleButton } from "@/components/theme-toggle-button";

function AuthThemeToggle() {
  return (
    <ThemeToggleButton
      className="border !border-base-content/10 !text-base-content/70 hover:!bg-base-content/10"
      color="ghost"
      shape="circle"
    />
  );
}

export { AuthThemeToggle };
