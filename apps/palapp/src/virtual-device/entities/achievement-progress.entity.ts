import {
  AchievementProgress,
  ProgressStatus,
} from '@haivivi-platform/pal-sdk-ts';
import { Prop } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

import { PalAppAchievement } from 'src/achievement';
import { PalAppAchievementType } from 'src/achievement-type';
import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { SortFields } from 'src/lib/sort';
import { MongoEntity } from 'src/mongo';

import { PalAppVirtualDevice } from './virtual-device.entity';

export const ProgressStatusEnum: { [K in ProgressStatus]: K } = {
  UNFINISHED: 'UNFINISHED',
  FINISHED: 'FINISHED',
  SEALED: 'SEALED',
};

@SortFields(['displayOrder'])
export class PalAppAchievementProgressDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  uid: string;

  /**
   * 虚拟设备
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDevice: PalAppVirtualDevice;

  /**
   * 成就
   */
  @IsNotEmpty()
  @IsMongoId()
  achievement: PalAppAchievement;

  /**
   * 成就分类
   */
  @IsNotEmpty()
  @IsMongoId()
  achievementType: PalAppAchievementType;

  /**
   * 成就进度值
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  @Type(() => Number)
  progress?: number;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(ProgressStatusEnum)
  @ApiProperty({ enum: ProgressStatusEnum, enumName: 'ProgressStatus' })
  @Prop()
  status: ProgressStatus;
}

export class PalAppAchievementProgress extends IntersectionType(
  PalAppAchievementProgressDoc,
  MongoEntity,
) {
  static transToInstance(achievementProgress: AchievementProgress) {
    if (!achievementProgress) return null;
    const palAppAchievementProgress = new PalAppAchievementProgress();
    palAppAchievementProgress.achievement = PalAppAchievement.transToInstance(
      achievementProgress.achievement,
    );
    palAppAchievementProgress.achievementType =
      PalAppAchievementType.transToInstance(
        achievementProgress.achievementType,
      );
    palAppAchievementProgress.createAt = iosStringToDate(
      achievementProgress.createAt,
    );
    palAppAchievementProgress.createBy = achievementProgress.createBy;
    palAppAchievementProgress.id = achievementProgress.id;
    palAppAchievementProgress.progress = achievementProgress.progress;
    palAppAchievementProgress.status = achievementProgress.status;
    palAppAchievementProgress.uid = achievementProgress.uid;
    palAppAchievementProgress.updateAt = iosStringToDate(
      achievementProgress.updateAt,
    );
    palAppAchievementProgress.updateBy = achievementProgress.updateBy;
    palAppAchievementProgress.virtualDevice =
      PalAppVirtualDevice.transToInstance(achievementProgress.virtualDevice);
    return removeUndefinedProperties(palAppAchievementProgress);
  }
}
