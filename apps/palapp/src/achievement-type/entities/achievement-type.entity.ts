import { AchievementType } from '@haivivi-platform/pal-sdk-ts';
import { IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { SortFields } from 'src/lib/sort';
import { MongoEntity } from 'src/mongo';

@SortFields(['displayOrder'])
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
    palappAchievementType.createAt = iosStringToDate(achievementType.createAt);
    palappAchievementType.createBy = achievementType.createBy;
    palappAchievementType.displayOrder = achievementType.displayOrder;
    palappAchievementType.id = achievementType.id;
    palappAchievementType.name = achievementType.name;
    palappAchievementType.updateAt = iosStringToDate(achievementType.updateAt);
    palappAchievementType.updateBy = achievementType.updateBy;
    return removeUndefinedProperties(palappAchievementType);
  }
}
