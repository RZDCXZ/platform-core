"use client";

import { Bird } from "lucide-react";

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
    key: "cdcc-title",
    isTitle: true,
    label: "角色数字内容配置",
  },
  {
    key: "cdcc-character",
    label: "角色列表",
    permissions: routes.apps.cdcc.index.permissions,
    url: routes.apps.cdcc.index.path,
    icon: <Bird size={16} />,
    children: [
      {
        key: "cdcc-character-chat-topic",
        label: "聊天主题配置",
        disabled: true,
        matchRegex: routes.apps.cdcc.chatTopics.path(":id"),
      },
      {
        key: "cdcc-character-voice",
        label: "声音配置",
        disabled: true,
        matchRegex: routes.apps.cdcc.voices.path(":id"),
      },
    ],
  },
];

export default function AppLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
