import type { LucideIcon } from "lucide-react";

export interface IMenuItem {
  key: string;
  icon?: LucideIcon;
  label: string | React.ReactNode;
  isTitle?: boolean;
  url?: string;
  children?: IMenuItem[];
  permissions?: string[];
}
