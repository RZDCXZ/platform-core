"use server";

import type { AccessPolicy } from "@/features/access-policy";
import { listAccessPolicies } from "@/features/access-policy";
import type { ListTagsQuery } from "@/features/character";
import { listCharacters, listTags, ScopeLevelEnum } from "@/features/character";
import type {
  ListCharacterWithAccessPolicyQuery,
  ListChatTopicQuery,
} from "@/features/chat-topics";
import { listChatTopics } from "@/features/chat-topics";
import { type ListVoiceQuery, listVoices } from "@/features/voice";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

// 获取角色列表
export const listCharactersWithDigitalContents = makeAction(
  async (query: ListCharacterWithAccessPolicyQuery) => {
    const {
      scope,
      chatTopicIds,
      voiceIds,
      limit = 10,
      offset = 0,
      ...rest
    } = query;
    // 获取所有角色和访问策略
    const [charactersRes, policiesRes] = await Promise.all([
      listCharacters({
        ...rest,
        limit: 1000,
        offset: 0,
      }),
      listAccessPolicies({
        scopes: scope?.map((v) => `${ScopeLevelEnum.CHARACTER}:${v}`),
        populate: true,
        sort: "displayOrder",
        limit: 1000,
      }),
    ]);
    const policyMap = new Map<string, AccessPolicy[]>();

    (policiesRes.result as AccessPolicy[]).forEach((policy) => {
      if (!policyMap.has(policy.scope)) {
        // 如果当前 scope 不存在，初始化为一个空数组
        policyMap.set(policy.scope, []);
      }
      // 将 policy 添加到对应 scope 的数组中
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- ignore
      policyMap.get(policy.scope)!.push(policy);
    });

    // 如果没有筛选条件，直接返回所有数据
    if (!chatTopicIds && !voiceIds) {
      const result = charactersRes.result.map((char) => ({
        ...char,
        accessPolicy: policyMap.get(char.id),
      }));
      const paginatedResult = result.slice(offset, offset + limit);
      return {
        result: paginatedResult,
        total: result.length,
      };
    }

    const allCharactersWithPolicies = charactersRes.result.map((char) => ({
      ...char,
      accessPolicy: policyMap.get(char.id) || [], // 获取与角色关联的所有 policies
    }));
    // 根据聊天主题或语音名称筛选
    const filteredCharacters = allCharactersWithPolicies.filter((char) => {
      const matchesChatTopic = chatTopicIds
        ? char.accessPolicy.some((policy) =>
            chatTopicIds.includes(policy.resource),
          )
        : true;

      const matchesVoice = voiceIds
        ? char.accessPolicy.some((policy) => voiceIds.includes(policy.resource))
        : true;

      return matchesChatTopic && matchesVoice;
    });
    // 处理分页逻辑
    const paginatedResult = filteredCharacters.slice(offset, offset + limit);
    return {
      result: paginatedResult,
      total: filteredCharacters.length,
    };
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
