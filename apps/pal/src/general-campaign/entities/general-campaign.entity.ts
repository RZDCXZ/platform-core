import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsDefined,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

@Schema({
  _id: false,
  timestamps: false,
})
export class FreePlanDoc {
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  id: string;

  /**
   * 数量
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  quantity: number;
}

export const FreePlanSchema = SchemaFactory.createForClass(FreePlanDoc);
export class FreePlan extends FreePlanDoc {}

@Schema()
@SortFields(["expireAt"])
export class GeneralCampaignDoc {
  @IsString({ each: true })
  @IsOptional()
  @Prop()
  gtmLabels?: string[];

  /**
   * 促销名
   */
  @IsString()
  @IsNotEmpty()
  @Prop({ unique: true })
  name: string;

  /**
   * 促销过期时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  expireAt: Date;

  /**
   * free plan
   */
  @IsNotEmpty()
  @IsDefined()
  @ValidateNested()
  @Type(() => FreePlan)
  @Prop({ type: FreePlanSchema })
  freePlan: FreePlanDoc;
}

export const GeneralCampaignSchema = helper(
  SchemaFactory.createForClass(GeneralCampaignDoc),
);
export class GeneralCampaign extends IntersectionType(
  GeneralCampaignDoc,
  MongoEntity,
) {}
export type GeneralCampaignDocument = GeneralCampaignDoc & Document;
