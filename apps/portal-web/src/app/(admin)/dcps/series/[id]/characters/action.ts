"use server";

import { revalidatePath } from "next/cache";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import dayjs from "@/dayjs-config";
import {
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
  updateAccessPolicy,
} from "@/features/access-policy";
import {
  CharacterWithAccessPolicy,
  ListCharacterByPolicyQuery,
  listCharacterInSeriesWithAccessPolicy,
} from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import { getDeviceSeries } from "@/features/device-series";
import { listResourcePolicy } from "@/features/resource-policy";
import { ListTagsQuery, listTags } from "@/features/tag";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllCharacterInSeries = makeAction(
  async (query: ListCharacterByPolicyQuery & { status?: ShelfStatus }) => {
    return await listCharacterInSeriesWithAccessPolicy(query);
  },
  { permission: { requiredPermissions: [permissions.dcps.view] } },
);

export const createAccessPolicyInSeries = makeAction(
  async (
    character: CharacterWithAccessPolicy,
    seriesId: string,
    seriesNo: string,
    displayOrder?: number,
  ) => {
    await createAccessPolicy({
      scopeLevel: "DEVICE_SERIES_CODE",
      resourceType: "CHARACTER",
      scope: seriesNo,
      resource: character.id,
      displayOrder: displayOrder ?? dayjs().unix(), // 使用外部传入的 displayOrder 或当前时间
    });
    revalidatePath(routes.apps.dcps.series.character.view.path(seriesId));
  },
);

export const deleteAccessPolicyInSeries = makeAction(
  async (character: CharacterWithAccessPolicy, seriesId: string) => {
    if (!character.accessPolicy) {
      throw new Error("角色未上架,无法下架");
    }
    await deleteAccessPolicy(character.accessPolicy.id);
    revalidatePath(routes.apps.dcps.series.character.view.path(seriesId));
  },
);

export const getDeviceSeriesDetail = makeAction(async (id: string) => {
  const series = await getDeviceSeries(id);
  return series;
});

export const setDisplayOrder = makeAction(
  async (ids: string[], seriesId: string) => {
    const baseTime = dayjs().unix();
    await Promise.all(
      ids.map(async (id, index) =>
        updateAccessPolicy(id, { displayOrder: baseTime - index / 1000 }),
      ),
    );
    revalidatePath(routes.apps.dcps.series.character.view.path(seriesId));
  },
);

export const listAccessPoliciesWithCharacter = makeAction(
  async (scope: string[]) => {
    // 获取当前 partner
    const { data: partner } = await getPartnerByCurrentUser();
    const partnerId = partner?.id;

    if (!partnerId) {
      return [];
    }

    // 获取当前 partner 下的所有角色 ID
    const { result: resourcePolicies } = await listResourcePolicy({
      scopes: [`PARTNER:${partnerId}`],
      resourceType: "CHARACTER",
      limit: 1000,
      populate: true,
    });
    const partnerCharacterIds = new Set(
      resourcePolicies.map((policy) => policy.resource),
    );

    // 获取设备系列下的所有访问策略
    const { result: allPolicies } = await listAccessPolicies({
      scopes: scope.map((v) => `DEVICE_SERIES_CODE:${v}`),
      resourceType: "CHARACTER",
      limit: 1000,
      populate: true,
      sort: "-displayOrder",
    });

    // 筛选出属于当前 partner 角色的访问策略
    const filteredPolicies = allPolicies.filter((policy) =>
      partnerCharacterIds.has(policy.resource),
    );

    return filteredPolicies;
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
