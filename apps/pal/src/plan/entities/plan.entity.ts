import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDefined,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

/**
 * 套餐属性
 */
export enum PlanType {
  /**
   * 单次
   */
  ONE_TIME = "ONE_TIME",
  /**
   * 订阅
   */
  SUBSCRIPTION = "SUBSCRIPTION",
}

/**
 * 套餐时长
 */
export enum PlanPeriod {
  /**
   * 按月
   */
  MONTH = "MONTH",
  /**
   * 按季
   */
  QUARTER = "QUARTER",
  /**
   * 按年
   */
  YEAR = "YEAR",
}

/**
 * 套餐支付渠道
 */
export enum PlanChannel {
  /**
   * App Store
   */
  APP_STORE = "APP_STORE",
  /**
   * 微信
   */
  WECHAT = "WECHAT",
  /**
   * 支付宝
   */
  ALIPAY = "ALIPAY",
  /**
   * 测试渠道
   */
  TEST = "TEST",
  /**
   * 赠送
   */
  DISCOUNT_ORDER_TICKET = "DISCOUNT_ORDER_TICKET",

  /**
   * 设备礼品卡促销
   */
  DEVICE_GIFT_CARD = "DEVICE_GIFT_CARD",

  /**
   * 设备首次绑定
   */
  DEVICE_FIRST_BIND = "DEVICE_FIRST_BIND",
}

@Schema({ _id: false })
export class PlanChannelItemDoc {
  /**
   * 支付渠道
   */
  @IsNotEmpty()
  @IsEnum(PlanChannel)
  @ApiProperty({
    enum: PlanChannel,
    enumName: "PlanChannel",
  })
  @Prop()
  channel: PlanChannel;

  /**
   * 应用信息
   */
  @IsOptional()
  @IsString()
  @Prop()
  config: string;
}

export const PlanChannelItemSchema =
  SchemaFactory.createForClass(PlanChannelItemDoc);
export class PlanChannelItem extends PlanChannelItemDoc {}

@Schema()
export class PlanDoc {
  /**
   * 套餐名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * 支付渠道列表
   */
  @IsNotEmpty()
  @IsString({ each: true })
  @ApiProperty({
    enum: PlanChannel,
    enumName: "PlanChannel",
    isArray: true,
  })
  @Prop()
  channels: string[];

  /**
   * 支付渠道配置
   */
  @IsNotEmpty()
  @IsDefined()
  @ValidateNested({ each: true })
  @Type(() => PlanChannelItem)
  @Prop({ type: [PlanChannelItemSchema] })
  channelItems: PlanChannelItem[];

  /**
   * 套餐属性
   */
  @IsNotEmpty()
  @IsEnum(PlanType)
  @ApiProperty({
    enum: PlanType,
    enumName: "PlanType",
  })
  @Prop()
  type: PlanType;

  /**
   * 时长
   */
  @IsNotEmpty()
  @IsEnum(PlanPeriod)
  @ApiProperty({
    enum: PlanPeriod,
    enumName: "PlanPeriod",
  })
  @Prop()
  period: PlanPeriod;

  /**
   * 原价
   */
  @IsOptional()
  @IsString()
  @Prop()
  originalPrice?: string;

  /**
   * 优惠价
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  discountPrice: string;

  /**
   * 首购优惠价
   */
  @IsOptional()
  @IsString()
  @Prop()
  firsttimePrice?: string;

  /**
   * 启用首购优惠
   */
  @IsOptional()
  @IsBoolean()
  @ApiProperty({ description: "启用首购优惠" })
  @Prop({ default: false })
  enableFirsttimePrice?: boolean;
}

export const PlanSchema = helper(SchemaFactory.createForClass(PlanDoc));
export class Plan extends IntersectionType(PlanDoc, MongoEntity) {}
export type PlanDocument = Plan & Document;
