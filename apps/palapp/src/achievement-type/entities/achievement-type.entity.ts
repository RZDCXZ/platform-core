import { AchievementType } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { AchievementTypeBaseDoc } from "@repo/shared-module/achievement-type/entities/achievement-type.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";

import { MongoEntity } from "src/mongo";

export class PalAppAchievementTypeDoc extends AchievementTypeBaseDoc {}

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
