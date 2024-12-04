import {
  Plan,
  PlanChannel,
  PlanPeriod,
  PlanType,
} from '@haivivi-platform/pal-sdk-ts';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDefined,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { MongoEntity } from 'src/mongo';

export const PlanChannelEnum: { [K in PlanChannel]: K } = {
  APP_STORE: 'APP_STORE',
  WECHAT: 'WECHAT',
  ALIPAY: 'ALIPAY',
  TEST: 'TEST',
  DISCOUNT_ORDER_TICKET: 'DISCOUNT_ORDER_TICKET',
  DEVICE_GIFT_CARD: 'DEVICE_GIFT_CARD',
  DEVICE_FIRST_BIND: 'DEVICE_FIRST_BIND',
};

export const PlanPeriodEnum: { [K in PlanPeriod]: K } = {
  MONTH: 'MONTH',
  QUARTER: 'QUARTER',
  YEAR: 'YEAR',
};

export const PlanTypeEnum: { [K in PlanType]: K } = {
  ONE_TIME: 'ONE_TIME',
  SUBSCRIPTION: 'SUBSCRIPTION',
};

export class PalAppPlanChannelItem {
  /**
   * 支付渠道
   */
  @IsNotEmpty()
  @IsEnum(PlanChannelEnum)
  @ApiProperty({ enum: PlanChannelEnum, enumName: 'PlanChannel' })
  channel: PlanChannel;

  /**
   * 应用信息
   */
  @IsOptional()
  @IsString()
  config: string;
}

export class PalAppPlanDoc {
  /**
   * 套餐名
   */
  @IsNotEmpty()
  @IsString()
  name: string;

  /**
   * 支付渠道列表
   */
  @IsNotEmpty()
  @IsString({ each: true })
  @ApiProperty({
    enum: PlanChannelEnum,
    enumName: 'PlanChannel',
    isArray: true,
  })
  channels: PlanChannel[];

  /**
   * 支付渠道配置
   */
  @IsNotEmpty()
  @IsDefined()
  @ValidateNested({ each: true })
  @Type(() => PalAppPlanChannelItem)
  channelItems: PalAppPlanChannelItem[];

  /**
   * 套餐属性
   */
  @IsNotEmpty()
  @IsEnum(PlanTypeEnum)
  @ApiProperty({ enum: PlanTypeEnum, enumName: 'PlanType' })
  type: PlanType;

  /**
   * 时长
   */
  @IsNotEmpty()
  @IsEnum(PlanPeriodEnum)
  @ApiProperty({ enum: PlanPeriodEnum, enumName: 'PlanPeriod' })
  period: PlanPeriod;

  /**
   * 原价
   */
  @IsOptional()
  @IsString()
  originalPrice?: string;

  /**
   * 优惠价
   */
  @IsNotEmpty()
  @IsString()
  discountPrice: string;

  /**
   * 首购优惠价
   */
  @IsOptional()
  @IsString()
  firsttimePrice?: string;

  /**
   * 启用首购优惠
   */
  @IsOptional()
  @IsBoolean()
  enableFirsttimePrice?: boolean;
}

export class PalAppPlan extends IntersectionType(PalAppPlanDoc, MongoEntity) {
  static transToInstance(plan: Plan) {
    const palappPlan = new PalAppPlan();
    if (!plan) return null;
    palappPlan.channelItems = plan.channelItems;
    palappPlan.channels = plan.channels;
    palappPlan.createAt = iosStringToDate(plan.createAt);
    palappPlan.createBy = plan.createBy;
    palappPlan.discountPrice = plan.discountPrice;
    palappPlan.enableFirsttimePrice = plan.enableFirsttimePrice;
    palappPlan.firsttimePrice = plan.firsttimePrice;
    palappPlan.id = plan.id;
    palappPlan.name = plan.name;
    palappPlan.originalPrice = plan.originalPrice;
    palappPlan.period = plan.period;
    palappPlan.type = plan.type;
    palappPlan.updateAt = iosStringToDate(plan.updateAt);
    palappPlan.updateBy = plan.updateBy;
    return removeUndefinedProperties(palappPlan);
  }
}
