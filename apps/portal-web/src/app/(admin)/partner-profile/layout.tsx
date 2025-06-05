import { BookText, BookUser, Import } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "partner-profile-label",
    isTitle: true,
    label: "我的企业",
  },
  {
    key: "partner-profile-info",
    label: "基础信息",
    url: routes.apps.partnerProfile.info.path,
    permissions: routes.apps.partnerProfile.info.permissions,
    icon: <BookText className="size-4" />,
  },
  {
    key: "partner-profile-user-mgt",
    label: "用户管理",
    url: routes.apps.partnerProfile.user.view.path,
    permissions: routes.apps.partnerProfile.index.permissions,
    icon: <BookUser className="size-4" />,
  },
  {
    key: "partner-profile-wdt",
    label: "「 旺店通委外序列 」 导入配置",
    icon: <Import className="size-4" />,
    children: [
      {
        key: "partner-profile-wdt-warehouse",
        label: "仓库管理",
        url: routes.apps.partnerProfile.wdt.warehouse.index.path,
        permissions: routes.apps.partnerProfile.wdt.warehouse.index.permissions,
      },
      {
        key: "partner-profile-wdt-store",
        label: "店铺管理",
        url: routes.apps.partnerProfile.wdt.store.index.path,
        permissions: routes.apps.partnerProfile.wdt.store.index.permissions,
      },
    ],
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
