import { Server } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import { type IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

const menuItems: IMenuItem[] = [
  {
    key: "dcps-title",
    isTitle: true,
    label: "数字内容企业自管理",
  },
  {
    key: "dcps-series",
    label: "设备系列",
    url: routes.apps.dcps.index.path,
    permissions: routes.apps.dcps.index.permission,
    icon: <Server size={16} />,
    children: [
      {
        key: "dcps-series-character",
        label: "角色上下架",
        disabled: true,
        matchRegex: routes.apps.dcps.series.character.view.path(":id"),
      },
    ],
  },
];

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
