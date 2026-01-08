import { SquareMenu, Trophy } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "ach-label",
    isTitle: true,
    label: "成就管理",
  },
  {
    key: "ach-config",
    label: "成就设置",
    url: routes.apps.ach.config.path,
    permissions: routes.apps.ach.config.permissions,
    icon: <Trophy size={16} />,
  },
  {
    key: "ach-type",
    label: "成就分类",
    url: routes.apps.ach.type.path,
    permissions: routes.apps.ach.type.permissions,
    icon: <SquareMenu size={16} />,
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
