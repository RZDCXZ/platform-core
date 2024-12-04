import {
  PlanChannel,
  Subscription,
  SubscriptionStatus,
} from '@haivivi-platform/pal-sdk-ts';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { MongoEntity } from 'src/mongo';
import { PalAppPlan } from 'src/plan';

export const SubscriptionStatusEnum: { [K in SubscriptionStatus]: K } = {
  CREATED: 'CREATED',
  VALID: 'VALID',
  CANCELLED: 'CANCELLED',
};

export const PlanChannelEnum: { [K in PlanChannel]: K } = {
  APP_STORE: 'APP_STORE',
  WECHAT: 'WECHAT',
  ALIPAY: 'ALIPAY',
  TEST: 'TEST',
  DISCOUNT_ORDER_TICKET: 'DISCOUNT_ORDER_TICKET',
  DEVICE_GIFT_CARD: 'DEVICE_GIFT_CARD',
  DEVICE_FIRST_BIND: 'DEVICE_FIRST_BIND',
};

dayjs.extend(isSameOrAfter);

export class PalAppSubscriptionDoc {
  /**
   * 用户id
   */
  @IsOptional()
  @IsString()
  uid: string;

  /**
   * 套餐
   */
  @IsNotEmpty()
  plan: PalAppPlan;

  /**
   * 下次续订时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  nextRenewAt?: Date;

  /**
   * 最大续订次数
   */
  @IsOptional()
  @IsNumber()
  maximumRenewCount?: number;

  /**
   * 续订次数
   */
  @IsOptional()
  @IsNumber()
  renewCount?: number;

  /**
   * 累计支付金额
   */
  @IsOptional()
  @IsString()
  paidTotal?: string;

  /**
   * 续订状态
   */
  @ApiProperty({ enum: SubscriptionStatusEnum, enumName: 'SubscriptionStatus' })
  status: SubscriptionStatus;

  /**
   * 支付渠道
   */
  @IsNotEmpty()
  @IsEnum(PlanChannelEnum)
  @ApiProperty({ enum: PlanChannelEnum, enumName: 'PlanChannel' })
  channel: PlanChannel;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  description?: string;

  /**
   * externalId
   */
  @IsOptional()
  @IsString()
  externalId?: string;
}

export class PalAppSubscription extends IntersectionType(
  PalAppSubscriptionDoc,
  MongoEntity,
) {
  static transToInstance(subscription: Subscription) {
    if (!subscription) return null;
    const palappSubscription = new PalAppSubscription();
    palappSubscription.channel = subscription.channel;
    palappSubscription.createAt = iosStringToDate(subscription.createAt);
    palappSubscription.createBy = subscription.createBy;
    palappSubscription.description = subscription.description;
    palappSubscription.id = subscription.id;
    palappSubscription.renewCount = subscription.renewCount;
    palappSubscription.maximumRenewCount = subscription.maximumRenewCount;
    palappSubscription.paidTotal = subscription.paidTotal;
    palappSubscription.plan = PalAppPlan.transToInstance(subscription.plan);
    palappSubscription.nextRenewAt = iosStringToDate(subscription.nextRenewAt);
    palappSubscription.status = subscription.status;
    palappSubscription.uid = subscription.uid;
    palappSubscription.updateAt = iosStringToDate(subscription.updateAt);
    palappSubscription.updateBy = subscription.updateBy;
    palappSubscription.externalId = subscription.externalId;
    return removeUndefinedProperties(palappSubscription);
  }
}
