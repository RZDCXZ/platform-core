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
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";
import { Provider } from "src/provider/entities/provider.entity";
import { SMSSignature } from "src/sms-signature/entities/sms-signature.entity";

export enum SMSTemplateType {
  /**
   * 验证码短信
   */
  VERIFICATION = "VERIFICATION",
  /**
   * 通知短信
   */
  NOTIFICATION = "NOTIFICATION",
  /**
   * 营销短信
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
   * 提供商
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Provider",
    autopopulate: true,
  })
  provider!: Provider;

  /**
   * 短信模板名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 提供商模板 ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  providerTemplateId!: string;

  /**
   * 提供商类型，枚举值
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
   * 模板描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description!: string;

  /**
   * 短信签名 ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "SMSSignature",
    autopopulate: true,
  })
  smsSignature!: SMSSignature;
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
