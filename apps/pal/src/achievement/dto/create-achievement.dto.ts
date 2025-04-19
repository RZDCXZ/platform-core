import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { AchievementDoc } from "../entities/achievement.entity";

export class CreateAchievementDto extends OmitType(AchievementDoc, [
  "achievementType",
] as const) {
  /**
   * 分类
   */
  @IsNotEmpty()
  @IsMongoId()
  achievementTypeId: string;
}
