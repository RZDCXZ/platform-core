import { Payment, PlanChannel } from '@haivivi-platform/pal-sdk-ts';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { MongoEntity } from 'src/mongo';
import { PalAppSubscription } from 'src/subscription';

import { PalAppOrder } from './order.entity';

export const PlanChannelEnum: { [K in PlanChannel]: K } = {
  APP_STORE: 'APP_STORE',
  WECHAT: 'WECHAT',
  ALIPAY: 'ALIPAY',
  TEST: 'TEST',
  DISCOUNT_ORDER_TICKET: 'DISCOUNT_ORDER_TICKET',
  DEVICE_GIFT_CARD: 'DEVICE_GIFT_CARD',
  DEVICE_FIRST_BIND: 'DEVICE_FIRST_BIND',
};

export class PalAppPaymentDoc {
  /**
   * 用户id
   */
  @IsOptional()
  @IsString()
  uid: string;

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

  /**
   * 交易流水号
   */
  @IsNotEmpty()
  @IsString()
  txn: string;

  /**
   * 订单外部ID
   */
  @IsNotEmpty()
  @IsString()
  externalId: string;

  /**
   * 购买时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  purchaseAt: Date;

  /**
   * 购买金额
   */
  @IsNotEmpty()
  @IsString()
  amount: string;

  /**
   * 支付渠道
   */
  @IsOptional()
  @IsEnum(PlanChannelEnum)
  @ApiProperty({ enum: PlanChannelEnum, enumName: 'PlanChannel' })
  channel?: PlanChannel;

  /**
   * 取得回执时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  receiptAt?: Date;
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
    palappPayment.createAt = iosStringToDate(payment.createAt);
    palappPayment.createBy = payment.createBy;
    palappPayment.externalId = payment.externalId;
    palappPayment.id = payment.id;
    palappPayment.order = PalAppOrder.transToInstance(payment.order);
    palappPayment.purchaseAt = iosStringToDate(payment.purchaseAt);
    palappPayment.receiptAt = iosStringToDate(payment.receiptAt);
    palappPayment.subscription = PalAppSubscription.transToInstance(
      payment.subscription,
    );
    palappPayment.txn = payment.txn;
    palappPayment.uid = payment.uid;
    palappPayment.updateAt = iosStringToDate(payment.updateAt);
    palappPayment.updateBy = payment.updateBy;
    return removeUndefinedProperties(palappPayment);
  }
}
