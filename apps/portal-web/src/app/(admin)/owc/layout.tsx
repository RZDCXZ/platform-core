import { Image, SquareMenu } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "owc-label",
    isTitle: true,
    label: "官网配置",
  },
  {
    key: "owc-home",
    label: "首页",
    url: routes.apps.owc.home.path,
    permissions: routes.apps.owc.home.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "owc-bubblepal",
    label: "BubblePal 产品详情页",
    url: routes.apps.owc.bubblepal.path,
    permissions: routes.apps.owc.bubblepal.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "owc-cocomate",
    label: "Cocomate 产品详情页",
    url: routes.apps.owc.cocomate.path,
    permissions: routes.apps.owc.cocomate.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "owc-application",
    label: "应用下载",
    url: routes.apps.owc.application.path,
    permissions: routes.apps.owc.application.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "owc-about-us",
    label: "关于我们",
    url: routes.apps.owc.aboutUs.path,
    permissions: routes.apps.owc.aboutUs.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "owc-support",
    label: "支持中心",
    url: routes.apps.owc.support.path,
    permissions: routes.apps.owc.support.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "owc-shop",
    label: "Shop 链接",
    url: routes.apps.owc.shop.path,
    permissions: routes.apps.owc.shop.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "owc-policy",
    label: "协议设置",
    url: routes.apps.owc.policy.path,
    permissions: routes.apps.owc.policy.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "owc-document",
    label: "文档设置",
    url: routes.apps.owc.document.path,
    permissions: routes.apps.owc.document.permissions,
    icon: <Image size={16} />,
  },
  {
    key: "owc-leads",
    label: "订阅邮箱",
    url: routes.apps.owc.leads.path,
    permissions: routes.apps.owc.leads.permissions,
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
