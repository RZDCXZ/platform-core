import type { LucideIcon } from "@repo/ui/icons";

export interface IMenuItem {
  key: string;
  icon?: LucideIcon;
  label: string | React.ReactNode;
  isTitle?: boolean;
  url?: string;
  children?: IMenuItem[];
  permissions?: string[];
}
