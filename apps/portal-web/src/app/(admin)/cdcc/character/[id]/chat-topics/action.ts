"use server";

import { revalidatePath } from "next/cache";

import dayjs from "@/dayjs-config";
import {
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
  updateAccessPolicy,
} from "@/features/access-policy";
import {
  getCharacter,
  ResourceTypeEnum,
  ScopeLevelEnum,
} from "@/features/character";
import type {
  ChatTopicWithAccessPolicy,
  ListChatTopicWithAccessPolicyQuery,
} from "@/features/chat-topics";
import { listChatTopicsWithAccessPolicy } from "@/features/chat-topics";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";
//获取聊天主题
export const listAllChatTopicWithPolicy = makeAction(
  async (query: ListChatTopicWithAccessPolicyQuery) => {
    return await listChatTopicsWithAccessPolicy(query);
  },
  {
    permission: {
      requiredPermissions: [permissions.cdcc.view],
    },
  },
);

// 获取角色名称
export const getCharacterName = makeAction(async (id: string) => {
  const character = await getCharacter(id);
  return character.name;
});
export const setDisplayOrder = makeAction(
  async (ids: string[], characterId: string) => {
    const baseTime = dayjs().unix();
    await Promise.all(
      ids.map(async (id, index) =>
        updateAccessPolicy(id, { displayOrder: baseTime - index / 1000 }),
      ),
    );
    revalidatePath(routes.apps.cdcc.chatTopics.path(characterId));
  },
);
export const listAccessPoliciesWithCharacter = makeAction(
  async (scope: string[]) => {
    const { result: policies } = await listAccessPolicies({
      scopes: scope.map((v) => `${ScopeLevelEnum.CHARACTER}:${v}`),
      resourceType: ResourceTypeEnum.CHAT_TOPIC,
      limit: 1000,
      populate: true,
      sort: "-displayOrder",
    });

    return policies;
  },
);

export const createAccessPolicyInChatTopics = makeAction(
  async (
    chatTopic: ChatTopicWithAccessPolicy,
    characterId: string,
    displayOrder?: number,
  ) => {
    await createAccessPolicy({
      scopeLevel: ScopeLevelEnum.CHARACTER,
      resourceType: ResourceTypeEnum.CHAT_TOPIC,
      scope: characterId,
      resource: chatTopic.id,
      displayOrder: displayOrder ?? dayjs().unix(), // 使用外部传入的 displayOrder 或当前时间
    });
    revalidatePath(routes.apps.cdcc.chatTopics.path(characterId));
  },
);

export const deleteAccessPolicyInChatTopics = makeAction(
  async (chatTopic: ChatTopicWithAccessPolicy, characterId: string) => {
    if (!chatTopic.accessPolicy) {
      throw new Error("聊天主题未上架,无法下架");
    }
    await deleteAccessPolicy(chatTopic.accessPolicy.id);
    revalidatePath(routes.apps.cdcc.chatTopics.path(characterId));
  },
);
