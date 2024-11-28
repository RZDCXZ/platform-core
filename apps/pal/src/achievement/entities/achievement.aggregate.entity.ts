import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export enum AchievementGroupField {
  achievementType = 'achievementType',
}

export class AchievementAggregateResult {
  @IsOptional()
  @IsString()
  achievementType?: string;

  /**
   * 统计数量
   */
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  count: number;
}
