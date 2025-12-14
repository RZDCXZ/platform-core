import {
  Payment,
  PlanChannel as PlanChannelType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { PaymentBaseDoc } from "@repo/shared-module/payment/entities/payment.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsEnum, IsMongoId, IsOptional } from "class-validator";

import { MongoEntity } from "src/mongo";
import { PlanChannelEnum } from "src/plan";
import { PalAppSubscription } from "src/subscription";

import { PalAppOrder } from "./order.entity";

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
