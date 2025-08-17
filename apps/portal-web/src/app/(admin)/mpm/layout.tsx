import { MenuSquare, MessageSquareMore } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "mpm-label",
    isTitle: true,
    label: "消息与推送管理",
  },
  {
    key: "mpm-message",
    label: "消息列表",
    url: routes.apps.mpm.message.index.path,
    permissions: routes.apps.mpm.message.index.permissions,
    icon: <MessageSquareMore size={16} />,
  },
  {
    key: "mpm-delivery-record",
    label: "投递记录",
    url: routes.apps.mpm.deliveryRecord.index.path,
    permissions: routes.apps.mpm.deliveryRecord.index.permissions,
    icon: <MenuSquare size={16} />,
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
