import { toLabel } from "@/features/label";

import type { ChatTopic } from "./types";
import type { ChatTopic as BaseChatTopic } from "@haivivi/pal-sdk-ts-fetch";

export function toChatTopic(chatTopic: BaseChatTopic): ChatTopic {
  return {
    avatarUrl: chatTopic.avatarUrl,
    coverImageUrl: chatTopic.coverImageUrl,
    title: chatTopic.title,
    subtitle: chatTopic.subtitle,
    description: chatTopic.description,
    virtualDeviceCount: chatTopic.virtualDeviceCount,
    prompt: chatTopic.prompt,
    tunedLLM: chatTopic.tunedLLM,
    mediaAssets: chatTopic.mediaAssets,
    themeColor: chatTopic.themeColor,
    triggerCount: chatTopic.triggerCount,
    chatTopicPrompts: chatTopic.chatTopicPrompts,
    labels: chatTopic.labels?.map(toLabel),
    id: chatTopic.id,
    createAt: chatTopic.createAt,
    updateAt: chatTopic.updateAt,
    createBy: chatTopic.createBy,
    updateBy: chatTopic.updateBy,
    tunedLLMBackup: chatTopic.tunedLLMBackup,
  };
}
