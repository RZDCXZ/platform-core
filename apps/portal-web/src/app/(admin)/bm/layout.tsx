import { Archive, LayoutGrid } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "bm-label",
    isTitle: true,
    label: "BOM 管理",
  },
  {
    key: "bm-material",
    label: "物料列表",
    url: routes.apps.bm.material.path,
    permissions: routes.apps.bm.material.permissions,
    icon: <LayoutGrid size={16} />,
  },
  {
    key: "bm-material-archived",
    label: "已存档物料",
    url: routes.apps.bm.materialArchived.path,
    permissions: routes.apps.bm.materialArchived.permissions,
    icon: <Archive size={16} />,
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
