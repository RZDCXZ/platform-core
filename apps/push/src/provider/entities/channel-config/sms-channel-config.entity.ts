import { Schema, SchemaFactory } from "@nestjs/mongoose";

import { BaseChannelConfig } from "./base-channel-config.entity";

/**
 * 短信发送通道配置
 * 支持多种短信发送场景
 */
@Schema({ _id: false })
export class SMSChannelConfigDoc extends BaseChannelConfig {}
export const SMSChannelConfigSchema =
  SchemaFactory.createForClass(SMSChannelConfigDoc);
export class SMSChannelConfig extends SMSChannelConfigDoc {}
