import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";

import {
  ChannelConfig,
  ChannelConfigSchema,
} from "./channel-config/channel-config.entity";
import { ProviderAuth, ProviderAuthSchema } from "./provider-auth.entity";
import {
  ProviderContact,
  ProviderContactSchema,
} from "./provider-contact.entity";
import {
  ProviderQuotaConfig,
  ProviderQuotaConfigSchema,
} from "./provider-quotas.entity";

export enum ProviderType {
  JIGUANG = "JIGUANG", // 极光
  UMENG = "UMENG", // 友盟
  HUOSHAN = "HUOSHAN", // 火山云
  ALI_YUN = "ALI_YUN", // 阿里云
  NODE_MAILER = "NODE_MAILER", // NODE_MAILER
  POSTMARK = "POSTMARK", // POSTMARK
}

export enum ProviderStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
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
   * 提供商代码(用于URL和标识)
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  code!: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(ProviderStatus)
  @ApiProperty({
    enum: ProviderStatus,
    enumName: "ProviderStatus",
  })
  @Prop({ default: ProviderStatus.ACTIVE })
  status?: ProviderStatus;

  /**
   * 认证配置
   */
  @IsOptional()
  @Type(() => ProviderAuth)
  @Prop({ type: ProviderAuthSchema })
  @ValidateNested()
  auth?: ProviderAuth;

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

  /**
   * 配额信息
   */
  @IsOptional()
  @Type(() => ProviderQuotaConfig)
  @Prop({ type: ProviderQuotaConfigSchema })
  @ValidateNested()
  quotas?: ProviderQuotaConfig;
}

export const ProviderSchema = helper(SchemaFactory.createForClass(ProviderDoc));

export class Provider extends IntersectionType(ProviderDoc, MongoEntity) {}
export type ProviderDocument = Provider & Document;
ProviderSchema.plugin(autopopulate);
