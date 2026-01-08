"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toAchievementType } from "./dto";
import {
  AchievementType,
  CreateAchievementTypeDto,
  ListAchievementTypeQuery,
  UpdateAchievementTypeDto,
} from "./type";

export async function listAchievementTypes(
  query: ListAchievementTypeQuery,
): Promise<IResponsePaginated<AchievementType>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listAchievementType({
    query: { _limit: limit, _offset: offset, _sort: sort, ...filter },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toAchievementType),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createAchievementType(
  dto: CreateAchievementTypeDto,
): Promise<AchievementType> {
  const res = await pal.createAchievementType({ body: dto });
  return toAchievementType(res.data);
}

export async function updateAchievementType(
  id: string,
  dto: UpdateAchievementTypeDto,
): Promise<AchievementType> {
  const res = await pal.updateAchievementType({
    path: { achievementTypeId: id },
    body: dto,
  });
  return toAchievementType(res.data);
}

export async function safeDeleteAchievementType(id: string): Promise<void> {
  await pal.safeDeleteAchievementType({ path: { achievementTypeId: id } });
}
