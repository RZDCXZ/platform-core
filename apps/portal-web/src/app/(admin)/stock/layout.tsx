import {
  LayoutDashboard,
  Layers,
  Store,
  DatabaseBackup,
  Import,
} from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "stock-manage-label",
    isTitle: true,
    label: "库存管理",
  },
  {
    key: "stock-stats",
    label: "概览",
    url: routes.apps.stock.stats.path,
    permissions: routes.apps.stock.stats.permissions,
    icon: <LayoutDashboard />,
  },
  {
    key: "stock-items",
    label: "库存明细",
    url: routes.apps.stock.items.path,
    permissions: routes.apps.stock.items.permissions,
    icon: <Layers />,
  },
  {
    key: "stock-reseller",
    label: "经销商",
    url: routes.apps.stock.reseller.index.path,
    permissions: routes.apps.stock.reseller.index.permissions,
    icon: <Store />,
  },
  {
    key: "stock-wdt",
    label: "「 旺店通委外序列 」 导入配置",
    icon: <Import className="size-4" />,
    disabled: true,
    children: [
      {
        key: "stock-wdt-store",
        label: "店铺",
        url: routes.apps.stock.wdt.store.index.path,
        permissions: routes.apps.stock.wdt.store.index.permissions,
      },
      {
        key: "stock-wdt-warehouse",
        label: "仓库",
        url: routes.apps.stock.wdt.warehouse.index.path,
        permissions: routes.apps.stock.wdt.warehouse.index.permissions,
      },
    ],
  },
  {
    key: "stock-erp-sync",
    label: "同步 ERP 数据",
    url: routes.apps.stock.erpSync.index.path,
    permissions: routes.apps.stock.erpSync.index.permissions,
    icon: <DatabaseBackup />,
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
