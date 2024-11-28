import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Document, SchemaTypes } from 'mongoose';
import autopopulate from 'mongoose-autopopulate';

import { AchievementType } from 'src/achievement-type';
import { helper } from 'src/lib/mongoose-helper';
import { SortFields } from 'src/lib/sort';
import { MongoEntity } from 'src/mongo';

@Schema()
@SortFields(['displayOrder'])
export class AchievementDoc {
  /**
   * 成就名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * 分类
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
   * 匹配提示词
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  matchingPrompt: string;

  /**
   * 简要介绍
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  summary: string;

  /**
   * 详细介绍
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  detail: string;

  /**
   * 成就激活时的徽章图片
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  badge: string;

  /**
   * 成就未激活时的徽章图片
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  badgeInactive: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  displayOrder?: number;
}

export const AchievementSchema = helper(
  SchemaFactory.createForClass(AchievementDoc),
);
export class Achievement extends IntersectionType(
  AchievementDoc,
  MongoEntity,
) {}
export type AchievementDocument = AchievementDoc & Document;

// auto populate
AchievementSchema.plugin(autopopulate);
