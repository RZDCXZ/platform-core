import { Package } from "lucide-react";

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
    key: "dsppm-title",
    isTitle: true,
    label: "产品参数管理",
  },
  {
    key: "dsppm-product",
    label: "产品信息",
    permissions: routes.apps.dsppm.index.permission,
    url: routes.apps.dsppm.index.path,
    icon: <Package size={16} />,
  },
];

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
