import { Order, OrderStatus, PlanChannel } from '@haivivi-platform/pal-sdk-ts';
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
import { PalAppPlan } from 'src/plan';

export const OrderStatusEnum: { [K in OrderStatus]: K } = {
  CREATED: 'CREATED',
  UNPAID: 'UNPAID',
  COMPLETED: 'COMPLETED',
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

export class PalAppOrderDoc {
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
  @ApiProperty({ type: PalAppPlan })
  plan: PalAppPlan;

  /**
   * 支付渠道
   */
  @IsNotEmpty()
  @IsEnum(PlanChannelEnum)
  @ApiProperty({ enum: PlanChannelEnum, enumName: 'PlanChannel' })
  channel: PlanChannel;

  /**
   * 订单状态
   */
  @IsNotEmpty()
  @IsEnum(OrderStatusEnum)
  @ApiProperty({ enum: OrderStatusEnum, enumName: 'OrderStatus' })
  status: OrderStatus;

  /**
   * 支付时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  purchaseAt?: Date;

  /**
   * 外部订单编号
   */
  @IsOptional()
  @IsString()
  externalId?: string;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  description?: string;

  /**
   * 套餐ID
   */
  @IsNotEmpty()
  @IsMongoId()
  planId: string;
}

export class PalAppOrder extends IntersectionType(PalAppOrderDoc, MongoEntity) {
  static transToInstance(order: Order) {
    if (!order) return null;
    const palappOrder = new PalAppOrder();
    palappOrder.channel = order.channel;
    palappOrder.createAt = iosStringToDate(order.createAt);
    palappOrder.createBy = order.createBy;
    palappOrder.description = order.description;
    palappOrder.externalId = order.externalId;
    palappOrder.id = order.id;
    palappOrder.plan = PalAppPlan.transToInstance(order.plan);
    palappOrder.planId = order.planId;
    palappOrder.purchaseAt = iosStringToDate(order.purchaseAt);
    palappOrder.status = order.status;
    palappOrder.uid = order.uid;
    palappOrder.updateAt = iosStringToDate(order.updateAt);
    palappOrder.updateBy = order.updateBy;
    return removeUndefinedProperties(palappOrder);
  }
}
