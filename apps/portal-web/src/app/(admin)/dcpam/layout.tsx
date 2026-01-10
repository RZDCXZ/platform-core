import { BriefcaseBusiness, Server } from "lucide-react";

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
    key: "dcpam-title",
    isTitle: true,
    label: "企业访问权限管理",
  },
  {
    key: "dcpam-partner",
    label: "企业列表",
    url: routes.apps.dcpam.index.path,
    permissions: routes.apps.dcpam.index.permission,
    icon: <BriefcaseBusiness size={16} />,
    children: [
      {
        key: "dcpam-partner-character",
        label: "角色上下架",
        disabled: true,
        matchRegex: routes.apps.dcpam.partner.character.view.path(":id"),
      },
      {
        key: "dcpam-partner-series",
        label: "设备系列上下架",
        disabled: true,
        matchRegex: routes.apps.dcpam.partner.series.view.path(":id"),
      },
    ],
  },
  {
    key: "dcpam-device-series",
    label: "设备系列管理",
    url: routes.apps.dcpam.deviceSeries.index.path,
    permissions: routes.apps.dcpam.deviceSeries.index.permissions,
    icon: <Server size={16} />,
  },
  {
    key: "dcpam-series",
    label: "设备系列编号管理",
    url: routes.apps.dcpam.series.path,
    permissions: routes.apps.dcpam.series.permissions,
    icon: <Server size={16} />,
  },
];

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
