import { IsNotEmpty } from 'class-validator';

export class CharDailyRankAggResult {
  // 排名
  @IsNotEmpty()
  rank: number;

  // 角色 ID
  @IsNotEmpty()
  characterId: string;

  // 日均对话数汇总
  @IsNotEmpty()
  dailyConversationCountAgg: number;

  // 日均在线设备数汇总
  @IsNotEmpty()
  dailyOnlineDevicesAgg: number;

  // 设备日均对话轮次汇总
  @IsNotEmpty()
  dailySessionsPerDeviceAgg: number;

  // 日均人类字数汇总
  @IsNotEmpty()
  dailyHumanWordsAgg: number;

  // 日均AI字数汇总
  @IsNotEmpty()
  dailyAIWordsAgg: number;
}
