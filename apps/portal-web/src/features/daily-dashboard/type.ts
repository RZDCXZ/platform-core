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
