import {
  Plan,
  PlanChannel as PlanChannelType,
  PlanPeriod as PlanPeriodType,
  PlanType as PlanTypeType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { PlanBaseDoc } from "@repo/shared-module/plan/entities/plan.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsDefined,
  IsEnum,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from "class-validator";

import { MongoEntity } from "src/mongo";

export const PlanChannelEnum: { [K in PlanChannelType]: K } = {
  APP_STORE: "APP_STORE",
  WECHAT: "WECHAT",
  ALIPAY: "ALIPAY",
  TEST: "TEST",
  DISCOUNT_ORDER_TICKET: "DISCOUNT_ORDER_TICKET",
  DEVICE_GIFT_CARD: "DEVICE_GIFT_CARD",
  DEVICE_FIRST_BIND: "DEVICE_FIRST_BIND",
  GIFT_CARD: "GIFT_CARD",
};

export const PlanPeriodEnum: { [K in PlanPeriodType]: K } = {
  MONTH: "MONTH",
  QUARTER: "QUARTER",
  YEAR: "YEAR",
};

export const PlanTypeEnum: { [K in PlanTypeType]: K } = {
  ONE_TIME: "ONE_TIME",
  SUBSCRIPTION: "SUBSCRIPTION",
};

export class PalAppPlanChannelItem {
  /**
   * 支付渠道
   */
  @IsNotEmpty()
  @IsEnum(PlanChannelEnum)
  @ApiProperty({
    enum: PlanChannelEnum,
    enumName: "PlanChannel",
  })
  channel!: PlanChannelType;

  /**
   * 应用信息
   */
  @IsNotEmpty()
  @IsString()
  config: string;
}

export class PalAppPlanDoc extends OmitType(PlanBaseDoc, [
  "channels",
  "channelItems",
  "type",
  "period",
] as const) {
  /**
   * 支付渠道列表
   */
  @IsNotEmpty()
  @IsString({ each: true })
  @ApiProperty({
    enum: PlanChannelEnum,
    enumName: "PlanChannel",
    isArray: true,
  })
  channels!: PlanChannelType[];

  /**
   * 支付渠道配置
   */
  @IsNotEmpty()
  @IsDefined()
  @ValidateNested({ each: true })
  @Type(() => PalAppPlanChannelItem)
  channelItems!: PalAppPlanChannelItem[];

  /**
   * 套餐属性
   */
  @IsNotEmpty()
  @IsEnum(PlanTypeEnum)
  @ApiProperty({
    enum: PlanTypeEnum,
    enumName: "PlanType",
  })
  type!: PlanTypeType;

  /**
   * 时长
   */
  @IsNotEmpty()
  @IsEnum(PlanPeriodEnum)
  @ApiProperty({
    enum: PlanPeriodEnum,
    enumName: "PlanPeriod",
  })
  period!: PlanPeriodType;
}

export class PalAppPlan extends IntersectionType(PalAppPlanDoc, MongoEntity) {
  static transToInstance(plan: Plan) {
    const palappPlan = new PalAppPlan();
    if (!plan) return null;
    palappPlan.channelItems = plan.channelItems;
    palappPlan.channels = plan.channels;
    palappPlan.createAt = plan.createAt;
    palappPlan.createBy = plan.createBy;
    palappPlan.discountPrice = plan.discountPrice;
    palappPlan.enableFirsttimePrice = plan.enableFirsttimePrice;
    palappPlan.firsttimePrice = plan.firsttimePrice;
    palappPlan.id = plan.id;
    palappPlan.name = plan.name;
    palappPlan.originalPrice = plan.originalPrice;
    palappPlan.period = plan.period;
    palappPlan.type = plan.type;
    palappPlan.updateAt = plan.updateAt;
    palappPlan.updateBy = plan.updateBy;
    return removeUndefinedProperties(palappPlan);
  }
}
