import { KeySquare } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "rpc-label",
    isTitle: true,
    label: "资源访问策略配置",
  },
  {
    key: "rpc-resource-policy",
    label: "资源访问策略",
    url: routes.apps.rpc.resourcePolicy.index.path,
    // permissions: routes.apps.rpc.resourcePolicy.index.permissions,
    icon: <KeySquare size={16} />,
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
