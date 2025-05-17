import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum FeedbackType {
  APP_WISH_LIST = "APP_WISH_LIST", // 心愿单
  ABUSE_REPORT = "ABUSE_REPORT", // 不当行为报告
}

@Schema()
export class FeedbackDoc {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(FeedbackType)
  @ApiProperty({
    enum: FeedbackType,
    enumName: "FeedbackType",
  })
  @Prop()
  type: FeedbackType;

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

  @IsNotEmpty()
  @IsString()
  @Prop()
  content: string;
}

export const FeedbackSchema = helper(SchemaFactory.createForClass(FeedbackDoc));
export class Feedback extends IntersectionType(FeedbackDoc, MongoEntity) {}
export type FeedbackDocument = FeedbackDoc & Document;
