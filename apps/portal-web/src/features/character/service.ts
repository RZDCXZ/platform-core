"use server";

import { getPartnerByCurrentUser } from "@/app/(admin)/action.ts";
import type { AccessPolicy } from "@/features/access-policy";
import { listAccessPolicies } from "@/features/access-policy";
import { listResourcesWithPolicy } from "@/features/common/policy";
import { ShelfStatus } from "@/features/common/shelf";
import {
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
} from "@/features/resource-policy";
import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toCharacter, toTag, toTunedLLM } from "./dto";
import { ResourceTypeEnum, ScopeLevelEnum } from "./types";

import type {
  Character,
  CreateCharacterDto,
  ListCharacterByPolicyQuery,
  ListCharactersQuery,
  ListTagsQuery,
  ListTunedLlmQuery,
  ListCharacterWithResourcePolicyQuery,
  CharacterWithResourcePolicy,
  Tag,
  TunedLLM,
  UpdateCharacterDto,
  ListCharacterWithAccessPolicyQuery,
} from "./types";

export async function listCharacters(
  query: ListCharactersQuery = {},
): Promise<IResponsePaginated<Character>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listCharacters({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toCharacter),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createCharacter(
  dto: CreateCharacterDto,
): Promise<Character> {
  const res = await pal.createCharacter({ body: dto });
  return toCharacter(res.data);
}

export async function deleteCharacter(characterId: string): Promise<void> {
  const res = await pal.deleteCharacter({ path: { characterId } });
  return res.data;
}

export async function getCharacter(characterId: string): Promise<Character> {
  const res = await pal.getCharacter({ path: { characterId } });
  return toCharacter(res.data);
}

export async function updateCharacter(
  characterId: string,
  dto: UpdateCharacterDto,
): Promise<Character> {
  const res = await pal.updateCharacter({
    path: { characterId },
    body: dto,
  });
  return toCharacter(res.data);
}

export async function listTags(
  query: ListTagsQuery = {},
): Promise<IResponsePaginated<Tag>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listTags({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toTag),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function listTunedLlm(
  query: ListTunedLlmQuery = {},
): Promise<IResponsePaginated<TunedLLM>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listTunedLlm({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toTunedLLM),
    total: _total !== null ? Number(_total) : 0,
  };
}

function buildFiltersQuery(tagIds?: string[]): string | undefined {
  if (tagIds) {
    return JSON.stringify({ $in: tagIds.map((tagId) => `tagId:${tagId}`) });
  }
}

export async function listCharacterByPolicy(query: ListCharacterByPolicyQuery) {
  const {
    limit = 20,
    offset = 0,
    sort,
    name: title,
    id: resource,
    tagIds,
    scope,
    ...rest
  } = query;
  const q = {
    resource,
    title_like: title,
    filters: buildFiltersQuery(tagIds),
    ...rest,
  };
  //根据资源访问策略取得角色
  const policies = await listResourcePolicy({
    ...q,
    scopes: scope.map((v) => `${PolicyScopeLevelEnum.PARTNER}:${v}`),
    resourceType: PolicyResourceTypeEnum.CHARACTER,
    populate: true,
    limit,
    offset,
    sort,
  });
  const characters = policies.result
    .filter((policy) => policy.character)

    .map((policy) => toCharacter(policy.character as unknown as Character));
  return {
    result: characters,
    total: policies.total,
  };
}

export async function listCharactersWithResourcePolicy(
  query: ListCharacterWithResourcePolicyQuery,
): Promise<IResponsePaginated<CharacterWithResourcePolicy>> {
  const { scope, status, limit = 20, offset = 0, ...rest } = query;

  const result = await listResourcesWithPolicy({
    listResources: () => listCharacters({ ...rest, limit: 1000, offset: 0 }),
    listPolicies: () =>
      listResourcePolicy({
        scopes: scope?.map((v) => `${PolicyScopeLevelEnum.PARTNER}:${v}`),
        resourceType: PolicyResourceTypeEnum.CHARACTER,
        limit: 1000,
      }),
    status,
    limit,
    offset,
  });

  return result as IResponsePaginated<CharacterWithResourcePolicy>;
}

export async function listCharactersWithAccessPolicy(
  query: ListCharacterWithAccessPolicyQuery,
) {
  const {
    scope,
    chatTopicIds,
    voiceIds,
    limit = 20,
    offset = 0,
    ...rest
  } = query;

  // 获取所有角色和访问策略
  const [charactersRes, policiesRes] = await Promise.all([
    listCharacters({ ...rest, limit: 1000, offset: 0 }),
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
    policyMap.get(policy.scope)!.push(policy);
  });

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
}

export async function listCharacterInSeriesWithAccessPolicy(
  query: ListCharacterByPolicyQuery & { status?: ShelfStatus },
) {
  const { data: partner } = await getPartnerByCurrentUser();
  const partnerId = partner?.id;

  if (!partnerId) {
    return {
      result: [],
      total: 0,
    };
  }

  const { limit = 20, offset = 0, status, scope, ...rest } = query;

  // 使用通用工具函数获取带访问策略的角色列表
  const result = await listResourcesWithPolicy({
    listResources: () =>
      listCharacterByPolicy({
        ...rest,
        limit: 1000,
        scope: [partnerId],
      }),

    // 获取访问策略列表
    listPolicies: () =>
      listAccessPolicies({
        scopes: scope.map((v) => `${ScopeLevelEnum.DEVICE_SERIES_CODE}:${v}`),
        resourceType: ResourceTypeEnum.CHARACTER,
        limit: 1000,
        populate: false,
      }),
    status,
    limit,
    offset,
    policyField: "accessPolicy",
  });

  return result;
}
