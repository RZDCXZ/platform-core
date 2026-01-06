"use server";

import type { ListCharacterWithAccessPolicyQuery } from "@/features/character";
import { listCharactersWithAccessPolicy } from "@/features/character";
import type { ListChatTopicQuery } from "@/features/chat-topics";
import { listChatTopics } from "@/features/chat-topics";
import { ListTagsQuery, listTags } from "@/features/tag";
import { type ListVoiceQuery, listVoices } from "@/features/voice";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

// 获取角色列表
export const listCharactersWithDigitalContents = makeAction(
  async (query: ListCharacterWithAccessPolicyQuery) => {
    return await listCharactersWithAccessPolicy(query);
  },
  {
    permission: {
      requiredPermissions: [permissions.cdcc.view],
    },
  },
);

// 获取所有标签
export const listAllTags = makeAction(
  async (query: ListTagsQuery) => {
    const res = await listTags({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.cdcc.view],
    },
  },
);
// 获取所有聊天主题
export const listAllChatTopics = makeAction(
  async (query: ListChatTopicQuery) => {
    const res = await listChatTopics({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.cdcc.view],
    },
  },
);
// 获取所有声音
export const listAllVoices = makeAction(
  async (query: ListVoiceQuery) => {
    const res = await listVoices({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.cdcc.view],
    },
  },
);
