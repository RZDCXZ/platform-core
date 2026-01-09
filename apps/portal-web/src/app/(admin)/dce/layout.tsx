import {
  AudioLines,
  Bird,
  Disc3,
  MessageCircleMore,
  Podcast,
  Sparkles,
  Tag,
  WandSparkles,
} from "lucide-react";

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
    permissions: routes.apps.dce.character.index.permissions,
    url: routes.apps.dce.character.index.path,
    icon: <Bird size={16} />,
  },
  {
    key: "dce-voice",
    label: "声音编辑",
    permissions: routes.apps.dce.voice.index.permissions,
    url: routes.apps.dce.voice.index.path,
    icon: <AudioLines size={16} />,
  },
  {
    key: "dce-chat-topic",
    label: "聊天主题编辑",
    permissions: routes.apps.dce.chatTopic.index.permissions,
    url: routes.apps.dce.chatTopic.index.path,
    icon: <MessageCircleMore size={16} />,
  },
  {
    key: "dce-podcast",
    label: "播客编辑",
    permissions: routes.apps.dce.podcast.index.permissions,
    url: routes.apps.dce.podcast.index.path,
    icon: <Podcast size={16} />,
  },
  {
    key: "dce-album",
    label: "专辑编辑",
    permissions: routes.apps.dce.album.index.permissions,
    url: routes.apps.dce.album.index.path,
    icon: <Disc3 size={16} />,
  },
  {
    key: "dce-preset-prompt",
    label: "预设提示词",
    permissions: routes.apps.dce.presetPrompt.index.permissions,
    url: routes.apps.dce.presetPrompt.index.path,
    icon: <Sparkles size={16} />,
  },
  {
    key: "dce-tag",
    label: "角色标签",
    permissions: routes.apps.dce.tag.index.permissions,
    url: routes.apps.dce.tag.index.path,
    icon: <Tag size={16} />,
  },
  {
    key: "dce-tuned-llm-model",
    label: "预训练大模型",
    permissions: routes.apps.dce.tunedLlmModel.index.permissions,
    url: routes.apps.dce.tunedLlmModel.index.path,
    icon: <WandSparkles size={16} />,
  },
  {
    key: "dce-tts-model",
    label: "声音模型",
    permissions: routes.apps.dce.ttsModel.index.permissions,
    url: routes.apps.dce.ttsModel.index.path,
    icon: <WandSparkles size={16} />,
  },
];

export default function DceLayout({ children }: AppLayoutLayoutProps) {
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
