import { Achievement } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { AchievementBaseDoc } from "@repo/shared-module/achievement/entities/achievement.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { PalAppAchievementType } from "src/achievement-type";
import { MongoEntity } from "src/mongo";

export class PalAppAchievementDoc extends AchievementBaseDoc {
  /**
   * 分类
   */
  @IsNotEmpty()
  @IsMongoId()
  @Type(() => PalAppAchievementType)
  achievementType: PalAppAchievementType;
}

export class PalAppAchievement extends IntersectionType(
  PalAppAchievementDoc,
  MongoEntity,
) {
  static transToInstance(achievement: Achievement) {
    if (!achievement) return null;
    const palappAchievement = new PalAppAchievement();
    palappAchievement.achievementType = achievement.achievementType
      ? PalAppAchievementType.transToInstance(achievement.achievementType)
      : undefined;
    palappAchievement.badge = achievement.badge;
    palappAchievement.badgeInactive = achievement.badgeInactive;
    palappAchievement.createAt = achievement.createAt;
    palappAchievement.createBy = achievement.createBy;
    palappAchievement.detail = achievement.detail;
    palappAchievement.displayOrder = achievement.displayOrder;
    palappAchievement.id = achievement.id;
    palappAchievement.name = achievement.name;
    palappAchievement.summary = achievement.summary;
    palappAchievement.updateAt = achievement.updateAt;
    palappAchievement.updateBy = achievement.updateBy;
    return removeUndefinedProperties(palappAchievement);
  }
}
