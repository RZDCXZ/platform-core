import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Type } from "class-transformer";
import { IsOptional, ValidateNested } from "class-validator";

import {
  AppPushChannelConfig,
  AppPushChannelConfigSchema,
} from "./app-push-channel-config.entity";
import {
  EmailChannelConfig,
  EmailChannelConfigSchema,
} from "./email-channel-config.entity";
import {
  InboxChannelConfig,
  InboxChannelConfigSchema,
} from "./inbox-channel-config.entity";
import {
  SMSChannelConfig,
  SMSChannelConfigSchema,
} from "./sms-channel-config.entity";

export enum ChannelType {
  SMS = "SMS",
  MKTSMS = "MKTSMS",
  EMAIL = "EMAIL",
  MKTEMAIL = "MKTEMAIL",
  APPPUSH = "APPPUSH",
  INSITE = "INSITE",
}

export const channelTypeToField = {
  [ChannelType.SMS]: "sms",
  [ChannelType.MKTSMS]: "marketSms",
  [ChannelType.EMAIL]: "email",
  [ChannelType.MKTEMAIL]: "marketEmail",
  [ChannelType.APPPUSH]: "appPush",
  [ChannelType.INSITE]: "inSite",
};

/**
 * 渠道配置信息
 */
@Schema({ _id: false })
export class ChannelConfigDoc {
  /**
   * APP_PUSH 推送通道配置
   */
  @IsOptional()
  @Type(() => AppPushChannelConfig)
  @Prop({ type: AppPushChannelConfigSchema })
  @ValidateNested()
  appPush?: AppPushChannelConfig;

  /**
   * SMS 短信发送通道配置
   */
  @IsOptional()
  @Type(() => SMSChannelConfig)
  @Prop({ type: SMSChannelConfigSchema })
  @ValidateNested()
  sms?: SMSChannelConfig;

  /**
   * MARKET SMS MARKET短信发送通道配置
   */
  @IsOptional()
  @Type(() => SMSChannelConfig)
  @Prop({ type: SMSChannelConfigSchema })
  @ValidateNested()
  marketSms?: SMSChannelConfig;

  /**
   * EMAIL 邮件发送通道配置
   */
  @IsOptional()
  @Type(() => EmailChannelConfig)
  @Prop({ type: EmailChannelConfigSchema })
  @ValidateNested()
  email?: EmailChannelConfig;

  /**
   * MARKET EMAIL MARKET邮件发送通道配置
   */
  @IsOptional()
  @Type(() => EmailChannelConfig)
  @Prop({ type: EmailChannelConfigSchema })
  @ValidateNested()
  marketEmail?: EmailChannelConfig;

  /**
   * INBOX 收件箱通道配置
   */
  @IsOptional()
  @Type(() => InboxChannelConfig)
  @Prop({ type: InboxChannelConfigSchema })
  @ValidateNested()
  inbox?: InboxChannelConfig;
}
export const ChannelConfigSchema =
  SchemaFactory.createForClass(ChannelConfigDoc);
export class ChannelConfig extends ChannelConfigDoc {}
