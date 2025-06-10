import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsNotEmpty, IsString } from "class-validator";

import { BaseChannelConfig } from "./base-channel-config.entity";

/**
 * 短信发送通道配置
 * 支持多种短信发送场景
 */
@Schema({ _id: false })
export class SMSChannelConfigDoc extends BaseChannelConfig {
  /**
   * 签名配置
   */
  @IsNotEmpty()
  @IsString({ each: true })
  @Prop()
  signatures!: string[];
}
export const SMSChannelConfigSchema =
  SchemaFactory.createForClass(SMSChannelConfigDoc);
export class SMSChannelConfig extends SMSChannelConfigDoc {}
