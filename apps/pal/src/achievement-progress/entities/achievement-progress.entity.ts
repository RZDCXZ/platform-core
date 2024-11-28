import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Document, SchemaTypes } from 'mongoose';
import autopopulate from 'mongoose-autopopulate';

import { AchievementType } from 'src/achievement-type';
// eslint-disable-next-line import/order
import { Achievement } from 'src/achievement/entities/achievement.entity';
import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';
import { VirtualDevice } from 'src/virtual-device';

export enum ProgressStatus {
  UNFINISHED = 'UNFINISHED', // 未完成
  FINISHED = 'FINISHED', // 已完成
  SEALED = 'SEALED', // 已锁定
}
@Schema()
export class AchievementProgressDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  uid: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
   * 虚拟设备
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: VirtualDevice.name,
    autopopulate: true,
  })
  virtualDevice: VirtualDevice;

  /**
   * 成就
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Achievement.name,
    autopopulate: true,
  })
  achievement: Achievement;

  /**
   * 成就分类
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: AchievementType.name,
    autopopulate: true,
  })
  achievementType: AchievementType;

  /**
   * 成就
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  @Type(() => Number)
  @Prop({ default: 0, min: 0, max: 100 })
  progress?: number;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(ProgressStatus)
  @ApiProperty({ enum: ProgressStatus, enumName: 'ProgressStatus' })
  @Prop()
  status: ProgressStatus;

  /**
   * 用户完成成就编号
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  finishedNo?: number;
}

export const AchievementProgressSchema = helper(
  SchemaFactory.createForClass(AchievementProgressDoc),
);
export class AchievementProgress extends IntersectionType(
  AchievementProgressDoc,
  MongoEntity,
) {}
export type AchievementProgressDocument = AchievementProgressDoc & Document;

AchievementProgressSchema.index(
  { achievement: 1, virtualDevice: 1 },
  { unique: true },
);
// auto populate
AchievementProgressSchema.plugin(autopopulate);
