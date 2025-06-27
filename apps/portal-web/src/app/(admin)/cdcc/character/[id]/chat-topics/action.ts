"use server";

import { revalidatePath } from "next/cache";

import dayjs from "@/dayjs-config";
import type { AccessPolicy } from "@/features/access-policy";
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
import { listChatTopics } from "@/features/chat-topics";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";
//获取聊天主题
export const listAllChatTopicWithPolicy = makeAction(
  async (query: ListChatTopicWithAccessPolicyQuery) => {
    const { scope, status, limit = 10, offset = 0, ...rest } = query;

    // 获取所有角色和访问策略
    const [chatTopicRes, policiesRes] = await Promise.all([
      listChatTopics({
        ...rest,
        limit: 1000,
        offset: 0,
      }),
      listAccessPolicies({
        scopes: scope?.map((v) => `${ScopeLevelEnum.CHARACTER}:${v}`),
        resourceType: ResourceTypeEnum.CHAT_TOPIC,
        limit: 1000,
      }),
    ]);

    const policyMap = new Map<string, AccessPolicy>(
      (policiesRes.result as AccessPolicy[]).map((policy) => [
        policy.resource,
        policy,
      ]),
    );
    // 如果没有筛选状态，直接返回所有数据
    if (!status) {
      const result = chatTopicRes.result.map((char) => ({
        ...char,
        accessPolicy: policyMap.get(char.id),
      }));
      const paginatedResult = result.slice(offset, offset + limit);
      return {
        result: paginatedResult,
        total: result.length,
      };
    }
    // 根据状态筛选
    const filteredChatTopics = chatTopicRes.result
      .filter((char) =>
        status === "put" ? policyMap.has(char.id) : !policyMap.has(char.id),
      )
      .map((char) => ({
        ...char,
        accessPolicy: policyMap.get(char.id),
      }));

    // 处理分页逻辑
    const paginatedResult = filteredChatTopics.slice(offset, offset + limit);

    return {
      result: paginatedResult,
      total: filteredChatTopics.length,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.cdcc.view],
    },
  },
);
export const setAccessPolicyInCharacters = makeAction(
  async (
    chatTopic: ChatTopicWithAccessPolicy,
    chatTopicsId: string,
    index?: number,
  ) => {
    if (chatTopic.accessPolicy) {
      await deleteAccessPolicy(chatTopic.accessPolicy.id);
    } else {
      await createAccessPolicy({
        scopeLevel: ScopeLevelEnum.CHARACTER,
        resourceType: ResourceTypeEnum.CHAT_TOPIC,
        scope: chatTopicsId,
        resource: chatTopic.id,
        displayOrder: (dayjs().unix() + (index || 0)) / 1000, // 确保 displayOrder 在本次操作中不重复
      });
    }
    revalidatePath(
      routes.apps.cdcc.chatTopics.character.view.path(chatTopicsId),
    );
  },
);
export const setAllAccessPoliciesInCharacters = makeAction(
  async (
    {
      chatTopics: input,
      chatTopicsId,
    }: {
      chatTopics: ChatTopicWithAccessPolicy[];
      chatTopicsId: string;
    },
    operation: "put" | "remove",
  ) => {
    if (operation === "put") {
      const chatTopics = input.filter((chatTopic) => !chatTopic.accessPolicy);
      await Promise.all(
        chatTopics.map(async (chatTopic) =>
          createAccessPolicy({
            scopeLevel: ScopeLevelEnum.CHARACTER,
            resourceType: ResourceTypeEnum.CHAT_TOPIC,
            scope: chatTopicsId,
            resource: chatTopic.id,
            displayOrder: dayjs().unix(),
          }),
        ),
      );
    } else {
      const chatTopics = input.filter((chatTopic) => chatTopic.accessPolicy);
      await Promise.all(
        chatTopics.map(
          async (chatTopic) =>
            chatTopic.accessPolicy &&
            deleteAccessPolicy(chatTopic.accessPolicy.id),
        ),
      );
    }
    revalidatePath(
      routes.apps.cdcc.chatTopics.character.view.path(chatTopicsId),
    );
  },
);
// 获取角色名称
export const getCharacterName = makeAction(async (id: string) => {
  const character = await getCharacter(id);
  return character.name;
});
export const setDisplayOrder = makeAction(
  async (ids: string[], chatTopicsId: string) => {
    await Promise.all(
      ids.map(async (id, index) =>
        updateAccessPolicy(id, { displayOrder: dayjs().unix() + index }),
      ),
    );
    revalidatePath(
      routes.apps.cdcc.chatTopics.character.view.path(chatTopicsId),
    );
  },
);
export const listAccessPoliciesWithCharacter = makeAction(
  async (scope: string[]) => {
    const { result: policies } = await listAccessPolicies({
      scopes: scope.map((v) => `${ScopeLevelEnum.CHARACTER}:${v}`),
      resourceType: ResourceTypeEnum.CHAT_TOPIC,
      limit: 1000,
      populate: true,
      sort: "displayOrder",
    });

    return policies;
  },
);
