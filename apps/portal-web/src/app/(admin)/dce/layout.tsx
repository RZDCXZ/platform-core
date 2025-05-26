import { AudioLines, Baby, MessageCircleMore } from "lucide-react";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { routes } from "@/lib/route";
import { type IMenuItem } from "@/types/layout/admin";
export const dynamic = "force-dynamic";
interface AppLayoutLayoutProps {
  children: React.ReactNode;
}

const menuItems: IMenuItem[] = [
  {
    key: "dce-title",
    isTitle: true,
    label: "数字内容编辑",
  },
  {
    key: "dce-character",
    label: "角色编辑",
    permissions: routes.apps.dce.character.baseInfo.permissions,
    url: routes.apps.dce.character.baseInfo.path,
    matchRegex: "/dce/character/:id",
    icon: <Baby size={16} />,
  },
  {
    key: "dce-voice",
    label: "声音编辑",
    permissions: routes.apps.dce.voice.baseInfo.permissions,
    url: routes.apps.dce.voice.baseInfo.path,
    matchRegex: "/dce/voice/:id",
    icon: <AudioLines size={16} />,
  },
  {
    key: "dce-chat-topic",
    label: "聊天主题编辑",
    permissions: routes.apps.dce.chatTopic.baseInfo.permissions,
    url: routes.apps.dce.chatTopic.baseInfo.path,
    matchRegex: "/dce/chat-topic/:id",
    icon: <MessageCircleMore size={16} />,
  },
];

export default function DceLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
