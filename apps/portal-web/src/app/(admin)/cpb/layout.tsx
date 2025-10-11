import { LayoutDashboard } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import { type IMenuItem } from "@/types/layout/admin";

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "cpb-title",
    isTitle: true,
    label: "角色活跃度看板",
  },
  {
    key: "cpb-overview",
    label: "概览",
    icon: <LayoutDashboard size={16} />,
    permissions: routes.apps.cpb.index.permissions,
    url: routes.apps.cpb.index.path,
  },
];

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
