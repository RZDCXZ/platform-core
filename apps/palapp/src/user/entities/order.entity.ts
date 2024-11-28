import {
  Order,
  OrderStatus,
  OrderStatusType,
  PlanChannel,
  PlanChannelType,
} from '@haivivi/pal-sdk-ts';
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
  @IsEnum(PlanChannel)
  @ApiProperty({ enum: PlanChannel, enumName: 'PlanChannel' })
  channel: PlanChannelType;

  /**
   * 订单状态
   */
  @IsNotEmpty()
  @IsEnum(OrderStatus)
  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status: OrderStatusType;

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
