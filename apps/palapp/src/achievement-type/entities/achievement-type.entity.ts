import { AchievementType } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/helpers";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

@SortFields(["displayOrder"])
export class PalAppAchievementTypeDoc {
  /**
   * 分类名称
   */
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder?: number;
}

export class PalAppAchievementType extends IntersectionType(
  PalAppAchievementTypeDoc,
  MongoEntity,
) {
  static transToInstance(achievementType: AchievementType) {
    if (!achievementType) return null;
    const palappAchievementType = new PalAppAchievementType();
    palappAchievementType.createAt = achievementType.createAt;
    palappAchievementType.createBy = achievementType.createBy;
    palappAchievementType.displayOrder = achievementType.displayOrder;
    palappAchievementType.id = achievementType.id;
    palappAchievementType.name = achievementType.name;
    palappAchievementType.updateAt = achievementType.updateAt;
    palappAchievementType.updateBy = achievementType.updateBy;
    return removeUndefinedProperties(palappAchievementType);
  }
}
