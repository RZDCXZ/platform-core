"use server";

import { listCharacters } from "@/features/character/service";
import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import {
  toCharRankResult,
  toCharStatsResult,
  toCharStatsWithCharacterResult,
  toDailyTimeline,
  toWeeklyTimeline,
  toHourlyTimeline,
} from "./dto";

import type {
  CharRankResult,
  CharStatsWithCharacter,
  DailyTimeline,
  GetCharStatsData,
  GetDailyTimelineQuery,
  WeeklyTimeline,
  GetWeeklyTimelineQuery,
  GetHourlyTimelineQuery,
  HourlyTimelineResult,
} from "./type";

export async function getCharStats(data: GetCharStatsData) {
  const res = await pal.getCharStats({
    query: {
      ...data,
    },
  });
  return toCharStatsResult(res.data);
}

export async function getCharStatsWithCharacter(
  data: GetCharStatsData,
): Promise<CharStatsWithCharacter[]> {
  // 1. 获取基础统计数据
  const charStats = await getCharStats(data);

  // 2. 提取所有唯一的 characterId
  const characterIds = Array.from(
    new Set(
      charStats
        .map((item) => item.characterId)
        .filter((id): id is string => Boolean(id)),
    ),
  );

  // 3. 批量查询角色信息
  const { result: characters } = await listCharacters({
    id: characterIds,
    limit: characterIds.length,
  });

  // 4. 合并数据并返回
  return toCharStatsWithCharacterResult(charStats, characters);
}

export async function getDailyTimeline(
  query: GetDailyTimelineQuery,
): Promise<Array<DailyTimeline>> {
  const res = await pal.getDailyTimeline({ query });
  return res.data.map(toDailyTimeline);
}

export async function getWeeklyTimeline(
  query: GetWeeklyTimelineQuery,
): Promise<Array<WeeklyTimeline>> {
  const res = await pal.getWeeklyTimeline({ query });
  return res.data.map(toWeeklyTimeline);
}
/**
 * 获取角色排行榜数据
 */
export async function getCharRank(params: {
  series?: Array<number>;
}): Promise<IResponsePaginated<CharRankResult>> {
  const res = await pal.getCharRank({
    query: {
      series: params.series,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toCharRankResult),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function getHourlyTimeline(
  query: GetHourlyTimelineQuery,
): Promise<Array<HourlyTimelineResult>> {
  const res = await pal.getHourlyTimeline({ query });
  return res.data.map(toHourlyTimeline);
}
