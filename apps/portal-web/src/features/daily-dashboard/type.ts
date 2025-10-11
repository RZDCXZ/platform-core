import type { Character } from "@/features/character/types";

export interface GetCharStatsData {
  characterId?: string;
  chatTopicId?: string;
  endTime?: string;
  series?: number[];
  startTime?: string;
  timezone?: string;
  userScopes?: string[];
}

export interface CharStatsResult {
  rank: number;
  characterId: string;
  dailyConversationCountAgg: number;
  dailyOnlineDevicesAgg: number;
  dailySessionsPerDeviceAgg: number;
  dailyHumanWordsAgg: number;
  dailyAIWordsAgg: number;
}

export type CharStatsWithCharacter = CharStatsResult & {
  character?: Character;
};

export type DailyTimeline = {
  cutoffDate: string;
  onlineDevicesCount: number;
  aiOutputWordsTotal: number;
  humanInputWordsTotal: number;
  activatedDevicesCount: number;
  averageConversationRounds: number;
  totalActivatedDevices: number;
  onlineRate: number;
};

export type GetDailyTimelineQuery = {
  characterId?: string;
  chatTopicId?: string;
  endTime?: string;
  series?: Array<number>;
  startTime?: string;
  timezone?: string;
  userScopes?: Array<string>;
};

export interface CharRankResult {
  rank: number;
  characterId: string;
  characterName: string;
  deviceNum: number;
  deviceRatio: number;
}

export type WeeklyTimeline = {
  cutoffTime: string;
  onlineDevicesCount: number;
  aiOutputWordsTotal: number;
  humanInputWordsTotal: number;
  activatedDevicesCount: number;
  averageConversationRounds: number;
  totalActivatedDevices: number;
  onlineRate: number;
};

export type GetWeeklyTimelineQuery = {
  characterId?: string;
  chatTopicId?: string;
  endTime?: string;
  series?: Array<number>;
  startTime?: string;
  timezone?: string;
  userScopes?: Array<string>;
};

export type GetHourlyTimelineQuery = {
  characterId?: string;
  chatTopicId?: string;
  endTime?: string;
  series?: Array<number>;
  startTime?: string;
  timezone?: string;
  userScopes?: Array<string>;
};

export interface HourlyTimelineResult {
  cutoffTime: string;
  onlineDevicesCount: number;
  aiOutputWordsTotal: number;
  humanInputWordsTotal: number;
  activatedDevicesCount: number;
  averageConversationRounds: number;
  totalActivatedDevices: number;
  onlineRate: number;
}
