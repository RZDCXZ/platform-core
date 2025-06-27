"use server";

import { revalidatePath } from "next/cache";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import dayjs from "@/dayjs-config";
import type { AccessPolicy } from "@/features/access-policy";
import {
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
  updateAccessPolicy,
} from "@/features/access-policy";
import type {
  CharacterWithAccessPolicy,
  ListCharacterByPolicyQuery,
  ListTagsQuery,
} from "@/features/character";
import {
  listCharacterByPolicy,
  listTags,
  ResourceTypeEnum,
  ScopeLevelEnum,
} from "@/features/character";
import { getDeviceSeries } from "@/features/device-series";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllCharacterInSeries = makeAction(
  async (query: ListCharacterByPolicyQuery & { status?: string }) => {
    const { data: partner } = await getPartnerByCurrentUser();
    const ns = partner?.loginNsKey;
    if (ns) {
      const { limit = 10, offset = 0, status, scope, ...rest } = query;
      const q = {
        ...rest,
        limit: 1000,
        scope: [ns],
      };
      // 获取所有角色和访问策略
      const [charactersRes, policiesRes] = await Promise.all([
        listCharacterByPolicy(q),
        listAccessPolicies({
          scopes: scope.map((v) => `${ScopeLevelEnum.DEVICE_SERIES_CODE}:${v}`),
          resourceType: ResourceTypeEnum.CHARACTER,
          limit: 1000,
          populate: false,
        }),
      ]);
      const characters = charactersRes.result;

      const policyMap = new Map<string, AccessPolicy>(
        (policiesRes.result as AccessPolicy[]).map((policy) => [
          policy.resource,
          policy,
        ]),
      );

      // 如果没有筛选状态，直接返回所有角色数据
      if (!status) {
        const result = characters.map((char) => ({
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
      const filteredCharacters = characters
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
    }
    return {
      result: [],
      total: 0,
    };
  },
  { permission: { requiredPermissions: [permissions.dcps.view] } },
);

export const setAccessPolicyInSeries = makeAction(
  async (
    character: CharacterWithAccessPolicy,
    seriesId: string,
    seriesNo: string,
  ) => {
    if (character.accessPolicy) {
      await deleteAccessPolicy(character.accessPolicy.id);
    } else {
      await createAccessPolicy({
        scopeLevel: ScopeLevelEnum.DEVICE_SERIES_CODE,
        resourceType: ResourceTypeEnum.CHARACTER,
        scope: seriesNo,
        resource: character.id,
        displayOrder: dayjs().unix(),
      });
    }
    revalidatePath(routes.apps.dcps.series.character.view.path(seriesId));
  },
);

export const setAllAccessPoliciesInSeries = makeAction(
  async (
    {
      characters: input,
      seriesNo,
      seriesId,
    }: {
      characters: CharacterWithAccessPolicy[];
      seriesNo: string;
      seriesId: string;
    },
    operation: "put" | "remove",
  ) => {
    if (operation === "put") {
      const characters = input.filter((character) => !character.accessPolicy);
      await Promise.all(
        characters.map(async (character) =>
          createAccessPolicy({
            scopeLevel: ScopeLevelEnum.DEVICE_SERIES_CODE,
            resourceType: ResourceTypeEnum.CHARACTER,
            scope: seriesNo,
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
    revalidatePath(routes.apps.dcps.series.character.view.path(seriesId));
  },
);

export const getDeviceSeriesDetail = makeAction(async (id: string) => {
  const series = await getDeviceSeries(id);
  return series;
});

export const setDisplayOrder = makeAction(
  async (ids: string[], seriesId: string) => {
    await Promise.all(
      ids.map(async (id, index) =>
        updateAccessPolicy(id, { displayOrder: dayjs().unix() + index }),
      ),
    );
    revalidatePath(routes.apps.dcps.series.character.view.path(seriesId));
  },
);

export const listAccessPoliciesWithCharacter = makeAction(
  async (scope: string[]) => {
    const { result: policies } = await listAccessPolicies({
      scopes: scope.map((v) => `${ScopeLevelEnum.DEVICE_SERIES_CODE}:${v}`),
      resourceType: ResourceTypeEnum.CHARACTER,
      limit: 1000,
      populate: true,
      sort: "displayOrder",
    });

    return policies;
  },
);
export const listAllTags = makeAction(
  async (query: ListTagsQuery) => {
    const res = await listTags({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dcps.view] } },
);
