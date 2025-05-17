import { Schema, Prop, SchemaFactory } from "@nestjs/mongoose";
import { Type } from "class-transformer";
import {
  IsOptional,
  IsString,
  IsNumber,
  IsBoolean,
  ValidateNested,
} from "class-validator";

/**
 * 限制配置
 */
@Schema({ _id: false })
export class SMSChannelLimitsDoc {
  /**
   * 最大长度
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  maxLength?: number;

  /**
   * 每日限额
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  dailyLimit?: number;

  /**
   * 每分钟限制
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  rateLimitPerMinute?: number;
}
export const SMSChannelLimitsSchema =
  SchemaFactory.createForClass(SMSChannelLimitsDoc);
export class SMSChannelLimits extends SMSChannelLimitsDoc {}

/**
 * 短信发送通道配置
 * 支持多种短信发送场景
 */
@Schema({ _id: false })
export class SMSChannelConfigDoc {
  /**
   * 是否启用
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  enabled?: boolean;

  /**
   * 签名配置
   */
  @IsOptional()
  @IsString()
  @Prop()
  signatures?: string;

  /**
   * 限制配置
   */
  @IsOptional()
  @Type(() => SMSChannelLimits)
  @Prop({ type: SMSChannelLimitsSchema })
  @ValidateNested()
  limits?: SMSChannelLimits;

  /**
   * 地区
   */
  @IsOptional()
  @IsString()
  @Prop()
  region?: string;
}
export const SMSChannelConfigSchema =
  SchemaFactory.createForClass(SMSChannelConfigDoc);
export class SMSChannelConfig extends SMSChannelConfigDoc {}
