import { IsNotEmpty } from 'class-validator';

export class CharRankAggResult {
  // 排名
  @IsNotEmpty()
  rank: number;

  // 角色 ID
  @IsNotEmpty()
  characterId: string;

  // 角色 名称
  @IsNotEmpty()
  characterName: string;

  // 绑定设备数量
  @IsNotEmpty()
  deviceNum: number;

  // 绑定设备占比
  @IsNotEmpty()
  deviceRatio: number;
}
