import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { AchievementBaseDoc } from "@repo/shared-module/achievement/entities/achievement.entity";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { AchievementType } from "src/achievement-type/entities/achievement-type.entity";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class AchievementDoc extends AchievementBaseDoc {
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
  @IsOptional()
  @IsString()
  @Prop()
  matchingPrompt?: string;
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
