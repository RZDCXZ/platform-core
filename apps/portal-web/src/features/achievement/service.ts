"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toAchievement } from "./dto";
import {
  Achievement,
  CreateAchievementDto,
  ListAchievementQuery,
  UpdateAchievementDto,
} from "./type";

export async function listAchievements(
  query: ListAchievementQuery,
): Promise<IResponsePaginated<Achievement>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listAchievements({
    query: { _limit: limit, _offset: offset, _sort: sort, ...filter },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toAchievement),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createAchievement(
  dto: CreateAchievementDto,
): Promise<Achievement> {
  const res = await pal.createAchievement({ body: dto });
  return toAchievement(res.data);
}

export async function updateAchievement(
  id: string,
  dto: UpdateAchievementDto,
): Promise<Achievement> {
  const res = await pal.updateAchievement({
    path: { achievementId: id },
    body: dto,
  });
  return toAchievement(res.data);
}

export async function deleteAchievement(id: string): Promise<void> {
  await pal.deleteAchievement({ path: { achievementId: id } });
}
