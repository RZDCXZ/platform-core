import { Schema, Prop, SchemaFactory } from "@nestjs/mongoose";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

/**
 * 各厂商推送通道配置
 * 支持个性化的厂商推送渠道配置
 */
@Schema({ _id: false })
export class AndroidPushConfigDoc {
  /**
   * 是否启用Android推送
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  enabled?: boolean;

  /**
   * 支持的厂商列表
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  vendors?: string[];
}
export const AndroidPushConfigSchema =
  SchemaFactory.createForClass(AndroidPushConfigDoc);
export class AndroidPushConfig extends AndroidPushConfigDoc {}

/**
 * iOS 推送配置
 * 针对苹果 iOS 平台的特殊配置
 */
@Schema({ _id: false })
export class IOSPushConfigDoc {
  /**
   * 是否启用iOS推送
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  enabled?: boolean;
}
export const IOSPushConfigSchema =
  SchemaFactory.createForClass(IOSPushConfigDoc);
export class IOSPushConfig extends IOSPushConfigDoc {}

/**
 * 鸿蒙操作系统推送配置
 * 专门为鸿蒙系统设计的推送配置
 */
@Schema({ _id: false })
export class HarmonyPushConfigDoc {
  /**
   * 是否启用鸿蒙推送
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  enabled?: boolean;
}
export const HarmonyPushConfigSchema =
  SchemaFactory.createForClass(HarmonyPushConfigDoc);
export class HarmonyPushConfig extends HarmonyPushConfigDoc {}

/**
 * 应用推送通道的综合配置
 * 整合 iOS、Android 和鸿蒙推送配置
 */
@Schema({ _id: false })
export class AppPushChannelConfigDoc {
  /**
   * 是否启用推送
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  enabled?: boolean;

  /**
   * iOS 推送配置
   */
  @IsOptional()
  @Type(() => IOSPushConfig)
  @Prop({ type: IOSPushConfigSchema })
  @ValidateNested()
  ios?: IOSPushConfig;

  /**
   * Android 推送配置
   */
  @IsOptional()
  @Type(() => AndroidPushConfig)
  @Prop({ type: AndroidPushConfigSchema })
  @ValidateNested()
  android?: AndroidPushConfig;

  /**
   * 鸿蒙推送配置
   */
  @IsOptional()
  @Type(() => HarmonyPushConfig)
  @Prop({ type: HarmonyPushConfigSchema })
  @ValidateNested()
  harmony?: HarmonyPushConfig;
}
export const AppPushChannelConfigSchema = SchemaFactory.createForClass(
  AppPushChannelConfigDoc,
);
export class AppPushChannelConfig extends AppPushChannelConfigDoc {}
