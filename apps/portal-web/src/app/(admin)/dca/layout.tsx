"use client";

import { LayoutGrid, SquareMenu } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import { type IMenuItem } from "@/types/layout/admin";

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export const dynamic = "force-dynamic";

const menuItems: IMenuItem[] = [
  {
    key: "dca-title",
    isTitle: true,
    label: "数字内容评审",
  },
  {
    key: "dca-pending-review",
    label: "待我评审",
    icon: <SquareMenu size={16} />,
    permissions: routes.apps.dca.pendingReview.index.permissions,
    url: routes.apps.dca.pendingReview.index.path,
    matchRegex: "/dca/pending-review",
  },
  {
    key: "dca-all",
    label: "全部评审",
    icon: <LayoutGrid size={16} />,
    permissions: routes.apps.dca.index.permissions,
    url: routes.apps.dca.index.path,
    matchRegex: "/dca/all",
  },
];

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
