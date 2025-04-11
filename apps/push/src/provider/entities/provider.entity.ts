import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsJSON,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { helper } from 'src/lib/mongoose-helper';
import { MongoBaseDoc, MongoEntity } from 'src/mongo';

import {
  AppPushChannelConfig,
  AppPushChannelConfigSchema,
} from './app-push-channel-config.entity';
import {
  EmailChannelConfig,
  EmailChannelConfigSchema,
} from './email-channel-config.entity';
import {
  InboxChannelConfig,
  InboxChannelConfigSchema,
} from './inbox-channel-config.entity';
import { ProviderAuth, ProviderAuthSchema } from './provider-auth.entity';
import {
  SMSChannelConfig,
  SMSChannelConfigSchema,
} from './sms-channel-config.entity';

export enum ProviderType {
  JIGUANG = 'JIGUANG', // 极光
  UMENG = 'UMENG', // 友盟
  HUOSHAN = 'HUOSHAN', // 火山云
}

export enum ProviderStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ERROR = 'ERROR',
}

@Schema({ _id: false })
export class ChannelConfigDoc {
  /**
   * APP_PUSH 推送通道配置
   */
  @IsOptional()
  @Type(() => AppPushChannelConfig)
  @Prop({ type: AppPushChannelConfigSchema })
  @ValidateNested()
  APP_PUSH?: AppPushChannelConfig;

  /**
   * SMS 短信发送通道配置
   */
  @IsOptional()
  @Type(() => SMSChannelConfig)
  @Prop({ type: SMSChannelConfigSchema })
  @ValidateNested()
  SMS?: SMSChannelConfig;

  /**
   * EMAIL 邮件发送通道配置
   */
  @IsOptional()
  @Type(() => EmailChannelConfig)
  @Prop({ type: EmailChannelConfigSchema })
  @ValidateNested()
  EMAIL?: EmailChannelConfig;

  /**
   * INBOX 收件箱通道配置
   */
  @IsOptional()
  @Type(() => InboxChannelConfig)
  @Prop({ type: InboxChannelConfigSchema })
  @ValidateNested()
  INBOX?: InboxChannelConfig;
}
export const ChannelConfigSchema =
  SchemaFactory.createForClass(ChannelConfigDoc);
export class ChannelConfig extends ChannelConfigDoc {}

/**
 * 联系信息
 */
@Schema({ _id: false })
export class ProviderContactDoc {
  /**
   * 联系人
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;

  /**
   * 电话
   */
  @IsOptional()
  @IsString()
  @Prop()
  phone?: string;

  /**
   * 邮箱
   */
  @IsOptional()
  @IsString()
  @Prop()
  email?: string;

  /**
   * 网站
   **/
  @IsOptional()
  @IsString()
  @Prop()
  website?: string;

  /**
   * 备注
   **/
  @IsOptional()
  @IsString()
  @Prop()
  notes?: string;
}
export const ProviderContactSchema =
  SchemaFactory.createForClass(ProviderContactDoc);
export class ProviderContact extends ProviderContactDoc {}

export enum QuotaReset {
  DAILY = 'DAILY',
  MONTHLY = 'MONTHLY',
  NEVER = 'NEVER',
}
/**
 * 配额信息
 */
@Schema({ _id: false })
export class ProviderQuotaDoc {
  /**
   * 限额
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  limit!: number;

  /**
   * 已使用
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  used!: number;

  /**
   * 重置周期
   */
  @IsNotEmpty()
  @IsEnum(QuotaReset)
  @ApiProperty({ enum: QuotaReset, enumName: 'QuotaReset' })
  @Prop()
  reset!: QuotaReset;
}
export const ProviderQuotaSchema =
  SchemaFactory.createForClass(ProviderQuotaDoc);
export class ProviderQuota extends ProviderQuotaDoc {}

@Schema({ _id: false })
export class ProviderQuotasDoc {
  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  APP_PUSH?: ProviderQuota;

  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  SMS?: ProviderQuota;

  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  EMAIL?: ProviderQuota;

  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  INBOX?: ProviderQuota;

  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  MKT_SMS?: ProviderQuota;

  @IsOptional()
  @Type(() => ProviderQuota)
  @Prop({ type: ProviderQuotaSchema })
  @ValidateNested()
  MKT_EMAIL?: ProviderQuota;
}
export const ProviderQuotasSchema =
  SchemaFactory.createForClass(ProviderQuotasDoc);
export class ProviderQuotas extends ProviderQuotasDoc {}

@Schema({ collection: 'push_providers' })
export class ProviderDoc extends MongoBaseDoc {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  projectId!: string;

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
  @ApiProperty({ enum: ProviderType, enumName: 'ProviderType' })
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
  @IsNotEmpty()
  @IsEnum(ProviderStatus)
  @ApiProperty({ enum: ProviderStatus, enumName: 'ProviderStatus' })
  @Prop({ default: ProviderStatus.ACTIVE })
  status!: ProviderStatus;

  /**
   * 认证配置
   */
  @IsNotEmpty()
  @Type(() => ProviderAuth)
  @Prop({ type: ProviderAuthSchema })
  @ValidateNested()
  auth!: ProviderAuth;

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
  @IsJSON()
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
  @Type(() => ProviderQuotas)
  @Prop({ type: ProviderQuotasSchema })
  @ValidateNested()
  quotas?: ProviderQuotas;
}

export const ProviderSchema = helper(SchemaFactory.createForClass(ProviderDoc));

export class Provider extends IntersectionType(ProviderDoc, MongoEntity) {}
export type ProviderDocument = Provider & Document;
