import { Globe, UsersRound } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "partners-label",
    isTitle: true,
    label: "合作伙伴管理",
  },
  {
    key: "partners-manage",
    label: "合作伙伴管理",
    url: routes.apps.partner.index.path,
    permissions: routes.apps.partner.index.permissions,
    icon: <UsersRound size={16} />,
  },
  {
    key: "device-sellers",
    label: "销售渠道",
    url: routes.apps.partner.deviceSellers.path,
    permissions: routes.apps.partner.deviceSellers.permissions,
    icon: <Globe size={16} />,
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
