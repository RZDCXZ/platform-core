import { Achievement } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/helpers";
import { Type } from "class-transformer";
import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { PalAppAchievementType } from "src/achievement-type";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

@SortFields(["displayOrder"])
export class PalAppAchievementDoc {
  /**
   * 成就名
   */
  @IsNotEmpty()
  @IsString()
  name: string;

  /**
   * 分类
   */
  @IsNotEmpty()
  @IsMongoId()
  @Type(() => PalAppAchievementType)
  achievementType: PalAppAchievementType;

  /**
   * 简要介绍
   */
  @IsNotEmpty()
  @IsString()
  summary: string;

  /**
   * 详细介绍
   */
  @IsNotEmpty()
  @IsString()
  detail: string;

  /**
   * 成就激活时的徽章图片
   */
  @IsNotEmpty()
  @IsString()
  badge: string;

  /**
   * 成就未激活时的徽章图片
   */
  @IsNotEmpty()
  @IsString()
  badgeInactive: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder?: number;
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
