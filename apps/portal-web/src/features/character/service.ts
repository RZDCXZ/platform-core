import {
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
} from "@/features/resource-policy";
import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toCharacter, toTag, toTunedLLM } from "./dto";

import type {
  Character,
  CreateCharacterDto,
  ListCharacterByPolicyQuery,
  ListCharactersQuery,
  ListTagsQuery,
  ListTunedLlmQuery,
  Tag,
  TunedLLM,
  UpdateCharacterDto,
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
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 上面已经过滤掉了
    .map((policy) => toCharacter(policy.character as unknown as Character));
  return {
    result: characters,
    total: policies.total,
  };
}
