import {
  CharStatsResult as BaseCharStatsResult,
  DailyTimelineResult as BaseType,
  WeeklyTimelineAggResult as BaseWeeklyTimeline,
  HourlyTimelineResult as BaseHourlyTimelineResult,
} from "@haivivi/pal-sdk-ts-fetch";

import type { Character } from "@/features/character";

import type {
  CharRankResult,
  CharStatsResult,
  CharStatsWithCharacter,
  DailyTimeline,
  WeeklyTimeline,
  HourlyTimelineResult,
} from "./type";
import type { CharRankResult as BaseCharRankResult } from "@haivivi/pal-sdk-ts-fetch";

export function toCharStatsResult(
  data: BaseCharStatsResult[],
): CharStatsResult[] {
  return data.map((item) => ({
    rank: item.rank,
    characterId: item.characterId,
    dailyConversationCountAgg: item.dailyConversationCountAgg,
    dailyOnlineDevicesAgg: item.dailyOnlineDevicesAgg,
    dailySessionsPerDeviceAgg: item.dailySessionsPerDeviceAgg,
    dailyHumanWordsAgg: item.dailyHumanWordsAgg,
    dailyAIWordsAgg: item.dailyAIWordsAgg,
  }));
}

export function toCharStatsWithCharacterResult(
  charStats: CharStatsResult[],
  characters: Character[],
): CharStatsWithCharacter[] {
  const characterMap = new Map(characters.map((char) => [char.id, char]));

  return charStats.map((item) => ({
    ...item,
    character: characterMap.get(item.characterId),
  }));
}

export function toDailyTimeline(data: BaseType): DailyTimeline {
  return {
    cutoffDate: data.cutoffDate,
    onlineDevicesCount: data.onlineDevicesCount,
    aiOutputWordsTotal: data.aiOutputWordsTotal,
    humanInputWordsTotal: data.humanInputWordsTotal,
    activatedDevicesCount: data.activatedDevicesCount,
    averageConversationRounds: data.averageConversationRounds,
    totalActivatedDevices: data.totalActivatedDevices,
    onlineRate: data.onlineRate,
  };
}

export function toCharRankResult(data: BaseCharRankResult): CharRankResult {
  return {
    rank: data.rank,
    characterId: data.characterId,
    characterName: data.characterName,
    deviceNum: data.deviceNum,
    deviceRatio: data.deviceRatio,
  };
}

export function toWeeklyTimeline(data: BaseWeeklyTimeline): WeeklyTimeline {
  return {
    cutoffTime: data.cutoffTime,
    onlineDevicesCount: data.onlineDevicesCount,
    aiOutputWordsTotal: data.aiOutputWordsTotal,
    humanInputWordsTotal: data.humanInputWordsTotal,
    activatedDevicesCount: data.activatedDevicesCount,
    averageConversationRounds: data.averageConversationRounds,
    totalActivatedDevices: data.totalActivatedDevices,
    onlineRate: data.onlineRate,
  };
}

export function toHourlyTimeline(
  data: BaseHourlyTimelineResult,
): HourlyTimelineResult {
  return {
    cutoffTime: data.cutoffTime,
    onlineDevicesCount: data.onlineDevicesCount,
    aiOutputWordsTotal: data.aiOutputWordsTotal,
    humanInputWordsTotal: data.humanInputWordsTotal,
    activatedDevicesCount: data.activatedDevicesCount,
    averageConversationRounds: data.averageConversationRounds,
    totalActivatedDevices: data.totalActivatedDevices,
    onlineRate: data.onlineRate,
  };
}
