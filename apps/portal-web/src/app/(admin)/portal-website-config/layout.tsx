import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/routes";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "portal-website-config-label",
    isTitle: true,
    label: "Portal 设置",
  },
  {
    key: "portal-website-config-base-info",
    label: "基本信息",
    url: routes.apps.portalWebsiteConfig.baseInfo.index.path,
    permission: routes.apps.portalWebsiteConfig.baseInfo.index.permission,
  },
  {
    key: "portal-website-config-menu",
    label: "菜单",
    url: routes.apps.portalWebsiteConfig.menu.index.path,
    permission: routes.apps.portalWebsiteConfig.menu.index.permission,
  },
  {
    key: "portal-website-config-ad",
    label: "广告图片",
    url: routes.apps.portalWebsiteConfig.ad.index.path,
    permission: routes.apps.portalWebsiteConfig.ad.index.permission,
  },
  {
    key: "portal-website-config-app",
    label: "APP 列表",
    url: routes.apps.portalWebsiteConfig.app.index.path,
    permission: routes.apps.portalWebsiteConfig.app.index.permission,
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
