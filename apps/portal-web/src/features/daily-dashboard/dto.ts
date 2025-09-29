import {
  CharStatsResult as BaseCharStatsResult,
  DailyTimelineResult as BaseType,
} from "@haivivi/pal-sdk-ts-fetch";

import type { Character } from "@/features/character";

import type {
  CharStatsResult,
  CharStatsWithCharacter,
  DailyTimeline,
} from "./type";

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
