"use client";

import { MenuSquare, MessageSquareMore } from "lucide-react";
import { useSearchParams } from "next/navigation";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

import { withKey } from "./utils";

interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  const searchParams = useSearchParams();
  const key = searchParams.get("key");

  const menuItems: IMenuItem[] = [
    {
      key: "mpm-label",
      isTitle: true,
      label: "消息与推送管理",
    },
    {
      key: "mpm-message",
      label: "消息列表",
      url: withKey(routes.apps.mpm.message.index.path, key),
      permissions: routes.apps.mpm.message.index.permissions,
      icon: <MessageSquareMore size={16} />,
    },
    {
      key: "mpm-delivery-record",
      label: "投递记录",
      url: withKey(routes.apps.mpm.deliveryRecord.index.path, key),
      permissions: routes.apps.mpm.deliveryRecord.index.permissions,
      icon: <MenuSquare size={16} />,
    },
  ];

  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
