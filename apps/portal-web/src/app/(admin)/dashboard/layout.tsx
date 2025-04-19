"use client";

import { Airplay } from "@repo/ui/icons";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/routes";
import type { IMenuItem } from "@/types/layout/admin";

const menuItems: IMenuItem[] = [
  {
    key: "dashboard",
    icon: Airplay,
    label: "日活数据看板",
    url: routes.pages.dashboard.path,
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
