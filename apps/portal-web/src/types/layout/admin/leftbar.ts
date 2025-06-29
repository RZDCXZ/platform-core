export interface IMenuItem {
  key: string;
  icon?: React.ReactNode;
  label: string | React.ReactNode;
  isTitle?: boolean;
  url?: string;
  children?: IMenuItem[];
  permissions?: string[];
  action?: {
    icon: React.ReactNode;
    url: string;
    permissions?: string[];
  };
  badge?: string | number;
  disabled?: boolean;
  matchRegex?: string;
  scrollable?: boolean;
}
