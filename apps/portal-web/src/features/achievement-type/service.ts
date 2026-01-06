"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toAchievementType } from "./dto";
import { AchievementType, ListAchievementTypeQuery } from "./type";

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
