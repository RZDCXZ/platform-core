import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";

import {
  ChannelConfig,
  ChannelConfigSchema,
} from "./channel-config/channel-config.entity";
import {
  ProviderContact,
  ProviderContactSchema,
} from "./provider-contact.entity";

export enum ProviderType {
  HUOSHANYUN = "HUOSHANYUN", // 火山云
  ALIYUN = "ALIYUN", // 阿里云
  NODEMAILER = "NODEMAILER", // NODE_MAILER
  POSTMARK = "POSTMARK", // POSTMARK
  JIGUANG = "JIGUANG", // 极光推送
}

export enum ProviderStatus {
  ENABLED = "ENABLED",
  DISABLED = "DISABLED",
  ERROR = "ERROR",
}

@Schema({ collection: "push_providers" })
export class ProviderDoc extends MongoBaseDoc {
  /**
   * 项目
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: Project.name,
    autopopulate: true,
  })
  project!: Project;

  /**
   * 提供商名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 提供商代码(用于URL和标识,不少于8位)
   */
  @IsNotEmpty()
  @IsString()
  @MinLength(8, { message: "key 字符串长度不能少于 8 位" })
  @Prop()
  key!: string;

  /**
   * 提供商类型
   */
  @IsNotEmpty()
  @IsEnum(ProviderType)
  @ApiProperty({
    enum: ProviderType,
    enumName: "ProviderType",
  })
  @Prop()
  type!: ProviderType;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(ProviderStatus)
  @ApiProperty({
    enum: ProviderStatus,
    enumName: "ProviderStatus",
  })
  @Prop({ default: ProviderStatus.ENABLED })
  status?: ProviderStatus;

  /**
   * 渠道配置
   */
  @IsOptional()
  @Type(() => ChannelConfig)
  @Prop({ type: ChannelConfigSchema })
  @ValidateNested()
  channelConfig?: ChannelConfig;

  /**
   * 提供商特定配置
   **/
  @IsOptional()
  @Prop()
  extras?: string;

  /**
   * 联系信息
   **/
  @IsOptional()
  @Type(() => ProviderContact)
  @Prop({ type: ProviderContactSchema })
  @ValidateNested()
  contact?: ProviderContact;
}

export const ProviderSchema = helper(SchemaFactory.createForClass(ProviderDoc));

export class Provider extends IntersectionType(ProviderDoc, MongoEntity) {}
export type ProviderDocument = Provider & Document;
ProviderSchema.plugin(autopopulate);

ProviderSchema.index(
  {
    project: 1,
    key: 1,
  },
  {
    unique: true,
  },
);
