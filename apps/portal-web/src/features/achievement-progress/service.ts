"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toAchievementProgress } from "./dto";

import type { AchievementProgress, ListAchievementProgressQuery } from "./type";

export async function listAchievementProgress(
  query: ListAchievementProgressQuery = {},
): Promise<IResponsePaginated<AchievementProgress>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await pal.listAchievementProgress({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toAchievementProgress),
    total: _total !== null ? Number(_total) : 0,
  };
}
