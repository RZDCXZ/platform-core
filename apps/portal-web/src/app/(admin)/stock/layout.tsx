import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/routes";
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
    permission: routes.apps.stock.stats.permission,
  },
  {
    key: "stock-items",
    label: "库存明细",
    url: routes.apps.stock.items.path,
    permission: routes.apps.stock.items.permission,
  },
  {
    key: "stock-reseller",
    label: "经销商",
    url: routes.apps.stock.reseller.index.path,
    permission: routes.apps.stock.reseller.index.permission,
  },
  {
    key: "stock-erp-sync",
    label: "同步 ERP 数据",
    url: routes.apps.stock.erpSync.index.path,
    permission: routes.apps.stock.erpSync.index.permission,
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
