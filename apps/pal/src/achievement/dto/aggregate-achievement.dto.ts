import { IsEnum, IsOptional } from "class-validator";

import { AchievementGroupField } from "../entities/achievement.aggregate.entity";

export class AggregateAchievementDto {
  /**
   * The group by clause
   */
  @IsOptional()
  @IsEnum(AchievementGroupField, { each: true })
  group?: AchievementGroupField[];
}
