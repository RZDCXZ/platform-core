import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";

export enum SMSTemplateType {
  /**
   * 验证码类
   */
  CAPTCHA = "CAPTCHA",
  /**
   * 通知类
   */
  NOTICE = "NOTICE",
  /**
   * 营销类
   */
  MARKETING = "MARKETING",
}

@Schema({ collection: "push_smstemplates" })
export class SMSTemplateDoc extends MongoBaseDoc {
  /**
   * 项目
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Project",
    autopopulate: true,
  })
  project!: Project;

  /**
   * 提供商ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  providerId!: string;

  /**
   * 提供商侧的模板ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  providerTemplateId!: string;

  /**
   * 模板名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 模板描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description!: string;

  /**
   * 模板类型
   */
  @IsNotEmpty()
  @IsEnum(SMSTemplateType)
  @ApiProperty({
    enum: SMSTemplateType,
    enumName: "SMSTemplateType",
  })
  @Prop()
  type!: SMSTemplateType;

  /**
   * 短信内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  content?: string;
}

export const SMSTemplateSchema = helper(
  SchemaFactory.createForClass(SMSTemplateDoc),
);

export class SMSTemplate extends IntersectionType(
  SMSTemplateDoc,
  MongoEntity,
) {}
export type SMSTemplateDocument = SMSTemplate & Document;
SMSTemplateSchema.plugin(autopopulate);
