import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { AchievementTypeBaseDoc } from "@repo/shared-module/achievement-type/entities/achievement-type.entity";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class AchievementTypeDoc extends AchievementTypeBaseDoc {}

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
