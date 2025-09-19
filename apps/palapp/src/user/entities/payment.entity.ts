import {
  Payment,
  PlanChannel as PlanChannelType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { PaymentBaseDoc } from "@repo/shared-module/payment/entities/payment.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsEnum, IsMongoId, IsOptional } from "class-validator";

import { MongoEntity } from "src/mongo";
import { PalAppSubscription } from "src/subscription";

import { PalAppOrder } from "./order.entity";

export const PlanChannelEnum: { [K in PlanChannelType]: K } = {
  APP_STORE: "APP_STORE",
  WECHAT: "WECHAT",
  ALIPAY: "ALIPAY",
  TEST: "TEST",
  DISCOUNT_ORDER_TICKET: "DISCOUNT_ORDER_TICKET",
  DEVICE_GIFT_CARD: "DEVICE_GIFT_CARD",
  DEVICE_FIRST_BIND: "DEVICE_FIRST_BIND",
};

export class PalAppPaymentDoc extends OmitType(PaymentBaseDoc, [
  "planId",
  "data",
  "userScope",
  "orderCreateAt",
  "subscriptionCreateAt",
  "channel",
] as const) {
  /**
   * 支付渠道
   */
  @IsOptional()
  @IsEnum(PlanChannelEnum)
  @ApiProperty({
    enum: PlanChannelEnum,
    enumName: "PlanChannel",
  })
  channel?: PlanChannelType;

  /**
   * 订阅
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({ type: PalAppSubscription })
  subscription?: PalAppSubscription;

  /**
   * 订单
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({ type: PalAppOrder })
  order?: PalAppOrder;
}

export class PalAppPayment extends IntersectionType(
  PalAppPaymentDoc,
  MongoEntity,
) {
  static transToInstance(payment: Payment) {
    if (!payment) return null;
    const palappPayment = new PalAppPayment();
    palappPayment.amount = payment.amount;
    palappPayment.channel = payment.channel;
    palappPayment.createAt = payment.createAt;
    palappPayment.createBy = payment.createBy;
    palappPayment.externalId = payment.externalId;
    palappPayment.id = payment.id;
    palappPayment.order = PalAppOrder.transToInstance(payment.order);
    palappPayment.purchaseAt = payment.purchaseAt;
    palappPayment.receiptAt = payment.receiptAt;
    palappPayment.subscription = PalAppSubscription.transToInstance(
      payment.subscription,
    );
    palappPayment.txn = payment.txn;
    palappPayment.uid = payment.uid;
    palappPayment.updateAt = payment.updateAt;
    palappPayment.updateBy = payment.updateBy;
    return removeUndefinedProperties(palappPayment);
  }
}
