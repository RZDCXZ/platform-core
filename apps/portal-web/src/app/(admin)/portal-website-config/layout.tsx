import {
  Image,
  Info,
  LayoutGrid,
  MessageSquareMore,
  SquareMenu,
} from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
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
    permissions: routes.apps.portalWebsiteConfig.baseInfo.index.permissions,
    icon: <Info size={16} />,
  },
  {
    key: "portal-website-config-menu",
    label: "菜单",
    url: routes.apps.portalWebsiteConfig.menu.index.path,
    permissions: routes.apps.portalWebsiteConfig.menu.index.permissions,
    icon: <SquareMenu size={16} />,
  },
  {
    key: "portal-website-config-ad",
    label: "广告图片",
    url: routes.apps.portalWebsiteConfig.ad.index.path,
    permissions: routes.apps.portalWebsiteConfig.ad.index.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "portal-website-config-app",
    label: "APP 列表",
    url: routes.apps.portalWebsiteConfig.app.index.path,
    permissions: routes.apps.portalWebsiteConfig.app.index.permissions,
    icon: <LayoutGrid size={16} />,
  },
  {
    key: "portal-website-config-push",
    label: "消息所属项目",
    url: routes.apps.portalWebsiteConfig.push.index.path,
    permissions: routes.apps.portalWebsiteConfig.push.index.permissions,
    icon: <MessageSquareMore size={16} />,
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
