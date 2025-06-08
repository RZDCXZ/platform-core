import { Info, Lock } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "personal-label",
    isTitle: true,
    label: "我的设置",
  },
  {
    key: "personal-profile",
    label: "基本信息",
    url: routes.apps.personal.profile.index.path,
    icon: <Info size={16} />,
  },
  {
    key: "personal-password",
    label: "修改密码",
    url: routes.apps.personal.password.index.path,
    icon: <Lock size={16} />,
  },
];

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
