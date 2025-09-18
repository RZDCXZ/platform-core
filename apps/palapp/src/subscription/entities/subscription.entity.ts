import {
  PlanChannel as PlanChannelType,
  Subscription,
  SubscriptionStatus as SubscriptionStatusType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { SubscriptionBaseDoc } from "@repo/shared-module/subscription/entities/subscription.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsEnum, IsNotEmpty } from "class-validator";

import { MongoEntity } from "src/mongo";
import { PalAppPlan } from "src/plan";

export const SubscriptionStatusEnum: { [K in SubscriptionStatusType]: K } = {
  CREATED: "CREATED",
  VALID: "VALID",
  CANCELLED: "CANCELLED",
};

export const PlanChannelEnum: { [K in PlanChannelType]: K } = {
  APP_STORE: "APP_STORE",
  WECHAT: "WECHAT",
  ALIPAY: "ALIPAY",
  TEST: "TEST",
  DISCOUNT_ORDER_TICKET: "DISCOUNT_ORDER_TICKET",
  DEVICE_GIFT_CARD: "DEVICE_GIFT_CARD",
  DEVICE_FIRST_BIND: "DEVICE_FIRST_BIND",
};

export class PalAppSubscriptionDoc extends OmitType(SubscriptionBaseDoc, [
  "status",
  "channel",
  "userScope",
] as const) {
  /**
   * 续订状态
   */
  @ApiProperty({
    enum: SubscriptionStatusEnum,
    enumName: "SubscriptionStatus",
  })
  status!: SubscriptionStatusType;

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
   * 套餐
   */
  @IsNotEmpty()
  plan!: PalAppPlan;
}

export class PalAppSubscription extends IntersectionType(
  PalAppSubscriptionDoc,
  MongoEntity,
) {
  static transToInstance(subscription: Subscription) {
    if (!subscription) return null;
    const palappSubscription = new PalAppSubscription();
    palappSubscription.channel = subscription.channel;
    palappSubscription.createAt = subscription.createAt;
    palappSubscription.createBy = subscription.createBy;
    palappSubscription.description = subscription.description;
    palappSubscription.id = subscription.id;
    palappSubscription.renewCount = subscription.renewCount;
    palappSubscription.maximumRenewCount = subscription.maximumRenewCount;
    palappSubscription.paidTotal = subscription.paidTotal;
    palappSubscription.plan = PalAppPlan.transToInstance(subscription.plan);
    palappSubscription.nextRenewAt = subscription.nextRenewAt;
    palappSubscription.status = subscription.status;
    palappSubscription.uid = subscription.uid;
    palappSubscription.updateAt = subscription.updateAt;
    palappSubscription.updateBy = subscription.updateBy;
    palappSubscription.externalId = subscription.externalId;
    return removeUndefinedProperties(palappSubscription);
  }
}
