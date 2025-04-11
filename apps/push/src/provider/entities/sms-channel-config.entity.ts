import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsNumber,
  IsNotEmpty,
  IsBoolean,
  ValidateNested,
} from 'class-validator';

/**
 * 签名配置
 */
@Schema({ _id: false })
export class SMSChannelSignatureDoc {
  /**
   * 默认签名
   */
  @IsOptional()
  @IsString()
  @Prop()
  default?: string;

  /**
   * 验证码签名
   */
  @IsOptional()
  @IsString()
  @Prop()
  verify?: string;

  /**
   * 通知签名
   */
  @IsOptional()
  @IsString()
  @Prop()
  notice?: string;

  /**
   * 营销签名
   */
  @IsOptional()
  @IsString()
  @Prop()
  marketing?: string;
}
export const SMSChannelSignatureSchema = SchemaFactory.createForClass(
  SMSChannelSignatureDoc,
);
export class SMSChannelSignature extends SMSChannelSignatureDoc {}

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
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  enabled!: boolean;

  /**
   * 签名配置
   */
  @IsOptional()
  @Type(() => SMSChannelSignature)
  @Prop({ type: SMSChannelSignatureSchema })
  @ValidateNested()
  signatures?: SMSChannelSignature;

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
