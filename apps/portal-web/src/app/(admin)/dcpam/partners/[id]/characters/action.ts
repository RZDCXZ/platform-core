"use server";

import { revalidatePath } from "next/cache";

import dayjs from "@/dayjs-config";
import type { AccessPolicy } from "@/features/access-policy";
import {
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
} from "@/features/access-policy";
import type {
  CharacterWithAccessPolicy,
  ListCharacterWithAccessPolicyQuery,
  ListTagsQuery,
  ListTunedLlmQuery,
} from "@/features/character";
import {
  listCharacters,
  listTags,
  listTunedLlm,
  ResourceTypeEnum,
  ScopeLevelEnum,
} from "@/features/character";
import { getPartner } from "@/features/partner";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllCharactersWithPolicy = makeAction(
  async (query: ListCharacterWithAccessPolicyQuery) => {
    const { scope, status, limit = 10, offset = 0, ...rest } = query;

    // 获取所有角色和访问策略
    const [charactersRes, policiesRes] = await Promise.all([
      listCharacters({
        ...rest,
        limit: 1000,
        offset: 0,
      }),
      listAccessPolicies({
        scopes: scope?.map((v) => `${ScopeLevelEnum.USER_SCOPE}:${v}`),
        resourceType: ResourceTypeEnum.CHARACTER,
        limit: 1000,
      }),
    ]);

    const policyMap = new Map<string, AccessPolicy>(
      (policiesRes.result as AccessPolicy[]).map((policy) => [
        policy.resource,
        policy,
      ]),
    );
    // 如果没有筛选状态，直接返回所有角色数据
    if (!status) {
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
    // 根据状态筛选角色
    const filteredCharacters = charactersRes.result
      .filter((char) =>
        status === "put" ? policyMap.has(char.id) : !policyMap.has(char.id),
      )
      .map((char) => ({
        ...char,
        accessPolicy: policyMap.get(char.id),
      }));
    // 处理分页逻辑
    const paginatedResult = filteredCharacters.slice(offset, offset + limit);

    return {
      result: paginatedResult,
      total: filteredCharacters.length,
    };
  },
  { permission: { requiredPermissions: [permissions.dcpam.view] } },
);

export const listAllTags = makeAction(
  async (query: ListTagsQuery) => {
    const res = await listTags({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dcpam.view] } },
);

export const listAllTunedLlm = makeAction(
  async (query: ListTunedLlmQuery) => {
    const res = await listTunedLlm({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dcpam.view] } },
);

export const setAccessPolicy = makeAction(
  async (
    character: CharacterWithAccessPolicy,
    scope: string,
    partnerId: string,
  ) => {
    if (character.accessPolicy) {
      await deleteAccessPolicy(character.accessPolicy.id);
    } else {
      await createAccessPolicy({
        scopeLevel: ScopeLevelEnum.USER_SCOPE,
        resourceType: ResourceTypeEnum.CHARACTER,
        scope,
        resource: character.id,
        displayOrder: dayjs().unix(),
      });
    }
    revalidatePath(routes.apps.dcpam.partner.character.view.path(partnerId));
  },
);

export const setAllAccessPolicies = makeAction(
  async (
    {
      characters: input,
      scope,
      partnerId,
    }: {
      characters: CharacterWithAccessPolicy[];
      scope: string;
      partnerId: string;
    },
    operation: "put" | "remove",
  ) => {
    if (operation === "put") {
      const characters = input.filter((character) => !character.accessPolicy);
      await Promise.all(
        characters.map(async (character) =>
          createAccessPolicy({
            scopeLevel: ScopeLevelEnum.USER_SCOPE,
            resourceType: ResourceTypeEnum.CHARACTER,
            scope,
            resource: character.id,
            displayOrder: dayjs().unix(),
          }),
        ),
      );
    } else {
      const characters = input.filter((character) => character.accessPolicy);
      await Promise.all(
        characters.map(
          async (character) =>
            character.accessPolicy &&
            deleteAccessPolicy(character.accessPolicy.id),
        ),
      );
    }
    revalidatePath(routes.apps.dcpam.partner.character.view.path(partnerId));
  },
);

export const getPartnerScope = makeAction(async (partnerId: string) => {
  const partner = await getPartner(partnerId);
  return partner?.loginNsKey ?? "";
});
