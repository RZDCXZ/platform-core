"use server";

import { revalidatePath } from "next/cache";

import dayjs from "@/dayjs-config";
import type {
  CharacterWithResourcePolicy,
  ListCharacterWithResourcePolicyQuery,
  ListTagsQuery,
  ListTunedLlmQuery,
} from "@/features/character";
import { listCharacters, listTags, listTunedLlm } from "@/features/character";
import { getPartner } from "@/features/partner";
import {
  createResourcePolicy,
  deleteResourcePolicy,
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
} from "@/features/resource-policy";
import type { ResourcePolicy } from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllCharactersWithPolicy = makeAction(
  async (query: ListCharacterWithResourcePolicyQuery) => {
    const { scope, status, limit = 20, offset = 0, ...rest } = query;

    // 获取所有角色和资源访问策略
    const [charactersRes, policiesRes] = await Promise.all([
      listCharacters({
        ...rest,
        limit: 1000,
        offset: 0,
      }),
      listResourcePolicy({
        scopes: scope?.map((v) => `${PolicyScopeLevelEnum.PARTNER}:${v}`),
        resourceType: PolicyResourceTypeEnum.CHARACTER,
        limit: 1000,
      }),
    ]);

    const policyMap = new Map<string, ResourcePolicy>(
      (policiesRes.result as ResourcePolicy[]).map((policy) => [
        policy.resource,
        policy,
      ]),
    );
    // 如果没有筛选状态，直接返回所有角色数据
    if (!status) {
      const result = charactersRes.result.map((char) => ({
        ...char,
        resourcePolicy: policyMap.get(char.id),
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
        resourcePolicy: policyMap.get(char.id),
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

export const setResourcePolicy = makeAction(
  async (
    character: CharacterWithResourcePolicy,
    partnerId: string,
    index?: number,
  ) => {
    if (character.resourcePolicy) {
      await deleteResourcePolicy(character.resourcePolicy.id);
    } else {
      await createResourcePolicy({
        scopeLevel: PolicyScopeLevelEnum.PARTNER,
        resourceType: PolicyResourceTypeEnum.CHARACTER,
        scope: partnerId,
        resource: character.id,
        displayOrder: dayjs().unix() + (index || 0),
      });
    }
    revalidatePath(routes.apps.dcpam.partner.character.view.path(partnerId));
  },
);

export const setAllResourcePolicies = makeAction(
  async (
    {
      characters: input,
      partnerId,
    }: {
      characters: CharacterWithResourcePolicy[];
      partnerId: string;
    },
    operation: "put" | "remove",
  ) => {
    if (operation === "put") {
      const characters = input.filter((character) => !character.resourcePolicy);
      await Promise.all(
        characters.map(async (character, index) =>
          createResourcePolicy({
            scopeLevel: PolicyScopeLevelEnum.PARTNER,
            resourceType: PolicyResourceTypeEnum.CHARACTER,
            scope: partnerId,
            resource: character.id,
            displayOrder: dayjs().unix() + index, // 确保 displayOrder 在本次操作中不重复
          }),
        ),
      );
    } else {
      const characters = input.filter((character) => character.resourcePolicy);
      await Promise.all(
        characters.map(
          async (character) =>
            character.resourcePolicy &&
            deleteResourcePolicy(character.resourcePolicy.id),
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
