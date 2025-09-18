import { Order, OrderStatus, PlanChannel } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { OrderBaseDoc } from "@repo/shared-module/order/entities/order.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import {
  IsEnum,
  IsNotEmpty, IsOptional, IsString,
} from "class-validator";

import { MongoEntity } from "src/mongo";
import { PalAppPlan } from "src/plan";

export const OrderStatusEnum: { [K in OrderStatus]: K } = {
  CREATED: "CREATED",
  UNPAID: "UNPAID",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

export const PlanChannelEnum: { [K in PlanChannel]: K } = {
  APP_STORE: "APP_STORE",
  WECHAT: "WECHAT",
  ALIPAY: "ALIPAY",
  TEST: "TEST",
  DISCOUNT_ORDER_TICKET: "DISCOUNT_ORDER_TICKET",
  DEVICE_GIFT_CARD: "DEVICE_GIFT_CARD",
  DEVICE_FIRST_BIND: "DEVICE_FIRST_BIND",
};

export class PalAppOrderDoc extends OmitType(OrderBaseDoc, [
  "status",
  "channel",
  "userScope",
] as const)  {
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
  @ApiProperty({
    enum: PlanChannelEnum,
    enumName: "PlanChannel",
  })
  channel: PlanChannel;

  /**
   * 订单状态
   */
  @IsNotEmpty()
  @IsEnum(OrderStatusEnum)
  @ApiProperty({
    enum: OrderStatusEnum,
    enumName: "OrderStatus",
  })
  status: OrderStatus;
}

export class PalAppOrder extends IntersectionType(PalAppOrderDoc, MongoEntity) {
  static transToInstance(order: Order) {
    if (!order) return null;
    const palappOrder = new PalAppOrder();
    palappOrder.channel = order.channel;
    palappOrder.createAt = order.createAt;
    palappOrder.createBy = order.createBy;
    palappOrder.description = order.description;
    palappOrder.externalId = order.externalId;
    palappOrder.id = order.id;
    palappOrder.plan = PalAppPlan.transToInstance(order.plan);
    palappOrder.planId = order.planId;
    palappOrder.purchaseAt = order.purchaseAt;
    palappOrder.status = order.status;
    palappOrder.uid = order.uid;
    palappOrder.updateAt = order.updateAt;
    palappOrder.updateBy = order.updateBy;
    return removeUndefinedProperties(palappOrder);
  }
}
