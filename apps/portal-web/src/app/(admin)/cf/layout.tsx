import { Heart, MessageCircleX } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "cf-label",
    isTitle: true,
    label: "用户反馈",
  },
  {
    key: "cf-app-wish-list",
    label: "心愿单",
    url: routes.apps.cf.appWishList.path,
    permissions: routes.apps.cf.appWishList.permissions,
    icon: <Heart size={16} />,
  },
  {
    key: "cf-abuse-report",
    label: "不良行为报告",
    url: routes.apps.cf.abuseReport.path,
    permissions: routes.apps.cf.abuseReport.permissions,
    icon: <MessageCircleX size={16} />,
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
