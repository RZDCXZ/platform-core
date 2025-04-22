import { Schema, Prop, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsNotEmpty,
  IsString,
  IsBoolean,
  IsOptional,
  IsNumber,
  IsEnum,
  ValidateNested,
  IsJSON,
} from "class-validator";

export enum Environment {
  DEVELOPMENT = "DEVELOPMENT",
  PRODUCTION = "PRODUCTION",
}

export enum VendorChannelConfigStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  ERROR = "ERROR",
}

/**
 * 各厂商推送通道配置
 * 支持个性化的厂商推送渠道配置
 */
@Schema({ _id: false })
export class VendorChannelConfigDoc {
  /**
   * 应用名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  appName!: string;

  /**
   * 是否启用
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  enabled!: boolean;

  /**
   * 通道优先级
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  priority?: number;

  /**
   * 应用ID (华为、小米、VIVO等)
   **/
  @IsOptional()
  @IsString()
  @Prop()
  appId?: string;

  /**
   * 应用Key (小米、OPPO、VIVO等)
   **/
  @IsOptional()
  @IsString()
  @Prop()
  appKey?: string;

  /**
   * 应用Secret (华为、小米、OPPO、VIVO等)
   **/
  @IsOptional()
  @IsString()
  @Prop()
  appSecret?: string;

  /**
   * 主密钥 (OPPO等)
   **/
  @IsOptional()
  @IsString()
  @Prop()
  masterSecret?: string;

  /**
   * 厂商特定的通道设置
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  settings?: string;

  /**
   * 通道状态
   */
  @IsOptional()
  @IsEnum(VendorChannelConfigStatus)
  @ApiProperty({
    enum: VendorChannelConfigStatus,
    enumName: "VendorChannelConfigStatus",
  })
  @Prop()
  status?: VendorChannelConfigStatus;

  /**
   * 状态信息(如错误原因)
   */
  @IsOptional()
  @IsString()
  @Prop()
  statusMessage?: string;
}
export const VendorChannelConfigSchema = SchemaFactory.createForClass(
  VendorChannelConfigDoc,
);
export class VendorChannelConfig extends VendorChannelConfigDoc {}

// Firebase Cloud Messaging 配置
// 用于配置 Google 推送服务
@Schema({ _id: false })
export class FCMConfigDoc {
  /**
   * 是否启用
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  enabled!: boolean;

  /**
   * Firebase 项目ID
   **/
  @IsOptional()
  @IsString()
  @Prop()
  projectId?: string;

  /**
   * 应用ID
   */
  @IsOptional()
  @IsString()
  @Prop()
  applicationId?: string;

  /**
   * API密钥
   */
  @IsOptional()
  @IsString()
  @Prop()
  apiKey?: string;

  /**
   * 消息发送者ID
   */
  @IsOptional()
  @IsString()
  @Prop()
  messagingSenderId?: string; // 消息发送者ID
}
export const FCMConfigSchema = SchemaFactory.createForClass(FCMConfigDoc);
export class FCMConfig extends FCMConfigDoc {}

/**
 * Android 推送配置
 * 各厂商通道配置
 */
@Schema({ _id: false })
export class AndroidPushConfigVendorDoc {
  /**
   * 小米推送
   */
  @IsOptional()
  @Type(() => VendorChannelConfig)
  @Prop({ type: VendorChannelConfigSchema })
  @ValidateNested()
  xiaomi?: VendorChannelConfig;

  /**
   * 华为推送
   */
  @IsOptional()
  @Type(() => VendorChannelConfig)
  @Prop({ type: VendorChannelConfigSchema })
  @ValidateNested()
  huawei?: VendorChannelConfig;

  /**
   * OPPO推送
   */
  @IsOptional()
  @Type(() => VendorChannelConfig)
  @Prop({ type: VendorChannelConfigSchema })
  @ValidateNested()
  oppo?: VendorChannelConfig;

  /**
   * VIVO推送
   */
  @IsOptional()
  @Type(() => VendorChannelConfig)
  @Prop({ type: VendorChannelConfigSchema })
  @ValidateNested()
  vivo?: VendorChannelConfig;

  /**
   * 魅族推送
   */
  @IsOptional()
  @Type(() => VendorChannelConfig)
  @Prop({ type: VendorChannelConfigSchema })
  @ValidateNested()
  meizu?: VendorChannelConfig;

  /**
   * 荣耀推送
   */
  @IsOptional()
  @Type(() => VendorChannelConfig)
  @Prop({ type: VendorChannelConfigSchema })
  @ValidateNested()
  honor?: VendorChannelConfig;

  /**
   * Firebase推送
   */
  @IsOptional()
  @Type(() => FCMConfig)
  @Prop({ type: FCMConfigSchema })
  @ValidateNested()
  fcm?: FCMConfig;
}
export const AndroidPushConfigVendorSchema = SchemaFactory.createForClass(
  AndroidPushConfigVendorDoc,
);
export class AndroidPushConfigVendor extends AndroidPushConfigVendorDoc {}

/**
 * Android 推送配置
 * 支持多种 Android 推送渠道
 */
@Schema({ _id: false })
export class AndroidPushConfigDoc {
  /**
   * 应用包名
   **/
  @IsNotEmpty()
  @IsString()
  @Prop()
  packageName!: string;

  /**
   * 各厂商通道配置
   */
  @IsOptional()
  @Type(() => AndroidPushConfigVendor)
  @Prop({ type: AndroidPushConfigVendorSchema })
  @ValidateNested()
  vendors?: AndroidPushConfigVendor;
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
   * 应用包名
   **/
  @IsNotEmpty()
  @IsString()
  @Prop()
  bundleId!: string;
  /**
   * APNs 推送证书
   */
  @IsOptional()
  @IsString()
  @Prop()
  apnsCertificate?: string;
  /**
   * 证书密码
   */
  @IsOptional()
  @IsString()
  @Prop()
  certificatePassword?: string;

  /**
   * 推送环境
   */
  @IsNotEmpty()
  @IsEnum(Environment)
  @ApiProperty({
    enum: Environment,
    enumName: "Environment",
  })
  @Prop()
  environment!: Environment;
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
   * 应用标识
   **/
  @IsNotEmpty()
  @IsString()
  @Prop()
  packageName!: string;
}
export const HarmonyPushConfigSchema =
  SchemaFactory.createForClass(HarmonyPushConfigDoc);
export class HarmonyPushConfig extends HarmonyPushConfigDoc {}

/**
 * 推送策略
 */
@Schema({ _id: false })
export class AppPushChannelStrategyDoc {
  /**
   * 默认优先级
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  defaultPriority?: number;

  /**
   * 消息生存时间（推送当前用户不在线时，为该用户保留多长时间的离线消息，以便其上线时再次推送。）
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  timeToLive?: number;

  /**
   * 最大缓存消息数（对离线设备，系统最多缓存多少条待发送消息）
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  maxCacheSize?: number;
}
export const AppPushChannelStrategySchema = SchemaFactory.createForClass(
  AppPushChannelStrategyDoc,
);
export class AppPushChannelStrategy extends AppPushChannelStrategyDoc {}

/**
 * 应用推送通道的综合配置
 * 整合 iOS、Android 和鸿蒙推送配置
 */
@Schema({ _id: false })
export class AppPushChannelConfigDoc {
  /**
   * 是否启用推送
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  enable!: boolean;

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

  /**
   * 推送策略
   */
  @IsOptional()
  @Type(() => AppPushChannelStrategy)
  @Prop({ type: AppPushChannelStrategySchema })
  @ValidateNested()
  strategy?: AppPushChannelStrategy;
}
export const AppPushChannelConfigSchema = SchemaFactory.createForClass(
  AppPushChannelConfigDoc,
);
export class AppPushChannelConfig extends AppPushChannelConfigDoc {}
