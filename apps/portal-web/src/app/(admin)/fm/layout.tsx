import { SquareMenu } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "fm-label",
    isTitle: true,
    label: "固件管理",
  },
  {
    key: "fm-firmwares",
    label: "固件管理",
    url: routes.apps.fm.firmwares.path,
    permissions: routes.apps.fm.firmwares.permissions,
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
