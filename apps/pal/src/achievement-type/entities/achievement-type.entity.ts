import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

@Schema()
@SortFields(["displayOrder"])
export class AchievementTypeDoc {
  /**
   * 分类名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  displayOrder?: number;
}

export const AchievementTypeSchema = helper(
  SchemaFactory.createForClass(AchievementTypeDoc),
);
export class AchievementType extends IntersectionType(
  AchievementTypeDoc,
  MongoEntity,
) {}
export type AchievementTypeDocument = AchievementTypeDoc & Document;

// auto populate
AchievementTypeSchema.plugin(autopopulate);
