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
  CharacterWithAccessPolicy,
  ListCharacterByPolicyQuery,
  listCharacterInSeriesWithAccessPolicy,
  listTags,
  ListTagsQuery,
  ResourceTypeEnum,
  ScopeLevelEnum,
} from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import { getDeviceSeries } from "@/features/device-series";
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
      scopeLevel: ScopeLevelEnum.DEVICE_SERIES_CODE,
      resourceType: ResourceTypeEnum.CHARACTER,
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
    const { result: policies } = await listAccessPolicies({
      scopes: scope.map((v) => `${ScopeLevelEnum.DEVICE_SERIES_CODE}:${v}`),
      resourceType: ResourceTypeEnum.CHARACTER,
      limit: 1000,
      populate: true,
      sort: "-displayOrder",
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
