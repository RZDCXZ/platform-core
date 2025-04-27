import { IsNotEmpty } from "class-validator";

export class WeeklyTimelineAggResult {
  // 开始时间_结束时间
  @IsNotEmpty()
  cutoffTime: string;

  // 当前时间区间内的在线设备总数
  @IsNotEmpty()
  onlineDevicesCount: number;

  // 当前时间区间内的 AI 输出字数
  @IsNotEmpty()
  aiOutputWordsTotal: number;

  // 当前时间区间内的人类输入字数
  @IsNotEmpty()
  humanInputWordsTotal: number;

  // 当前时间区间内的激活设备总数
  @IsNotEmpty()
  activatedDevicesCount: number;

  // 设备平均对话轮数
  @IsNotEmpty()
  averageConversationRounds: number;

  // 总激活设备数
  @IsNotEmpty()
  totalActivatedDevices: number;

  // 设备在线率 (百分比表示, 如 80 表示 80%)
  @IsNotEmpty()
  onlineRate: number;
}
