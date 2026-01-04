import { Building2, Wifi, Wrench } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "dlm-label",
    isTitle: true,
    label: "设备入网管理",
  },
  {
    key: "dlm-license",
    label: "入网管理",
    url: routes.apps.dlm.license.index.path,
    permissions: routes.apps.dlm.license.index.permissions,
    icon: <Wifi size={16} />,
  },
  {
    key: "dlm-production",
    label: "生产管理",
    url: routes.apps.dlm.production.index.path,
    permissions: routes.apps.dlm.production.index.permissions,
    icon: <Wrench size={16} />,
  },
  {
    key: "dlm-device-mfr",
    label: "制造商",
    url: routes.apps.dlm.deviceMfr.index.path,
    permissions: routes.apps.dlm.deviceMfr.index.permissions,
    icon: <Building2 size={16} />,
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
